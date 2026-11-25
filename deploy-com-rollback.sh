#!/usr/bin/env bash
#
# Roda o deploy do commit novo e, se ele falhar, volta para o commit anterior refazendo o deploy dele
# com o script do próprio commit anterior: é o caminho que já funcionou da última vez.
#
#   bash /tmp/observatur-deploy-com-rollback-<ambiente>.sh <producao|staging> <sha-anterior>
#
# O workflow chama uma CÓPIA deste arquivo em /tmp, de dentro da pasta do ambiente, depois do checkout
# do commit novo: o `git checkout` do anterior troca os arquivos do repo, o commit anterior pode nem ter
# este script, e o bash lê o arquivo aos poucos enquanto roda. Uma cópia por ambiente porque staging e
# produção rodam na mesma VPS.
#
# Na produção só volta quando nenhuma migration nova foi aplicada (a contagem da tabela `migrations`
# não mudou): com o schema novo, o código anterior pode não funcionar, e desfazer migration pode apagar
# dado. Aí a manutenção fica no ar. No staging volta sempre, porque o banco é recriado a cada deploy.
# O rollback é uma falha: o job sai vermelho em toda volta.
set -uo pipefail

ambiente=${1:?uso: deploy-com-rollback.sh <producao|staging> <sha-anterior>}
anterior=${2:?uso: deploy-com-rollback.sh <producao|staging> <sha-anterior>}

case "$ambiente" in
    producao) branch=main; script=deploy.sh ;;
    staging) branch=develop; script=deploy-staging.sh ;;
    *) echo "Ambiente desconhecido: $ambiente" >&2; exit 2 ;;
esac

LOCK=storage/framework/deploy.lock

# Lida no container do MySQL, com as credenciais dele: não depende do app novo subir. Imprime só o
# número, ou nada quando a leitura falha.
contar_migrations() {
    local total
    total=$(docker compose exec -T db sh -c 'MYSQL_PWD="$MYSQL_ROOT_PASSWORD" mysql -uroot -Nse "select count(*) from migrations" "$MYSQL_DATABASE"' 2>/dev/null) || return 0
    total=$(tr -d '[:space:]' <<<"$total")
    [[ "$total" =~ ^[0-9]+$ ]] && echo "$total"
    return 0
}

novo=$(git rev-parse HEAD)

antes=""
if [ "$ambiente" = producao ]; then
    antes=$(contar_migrations)
fi

bash "$script"
status=$?
if [ "$status" -eq 0 ]; then
    echo "Deploy concluído."
    exit 0
fi

echo "Deploy de $novo falhou (saída $status)." >&2

# Job reexecutado no mesmo commit: não há para onde voltar.
if [ "$anterior" = "$novo" ]; then
    echo "SEM ROLLBACK: commit anterior igual ao novo."
    exit "$status"
fi

if [ "$ambiente" = producao ]; then
    if [ -z "$antes" ]; then
        echo "SEM ROLLBACK: contagem de migrations ilegível; a produção fica em manutenção."
        exit "$status"
    fi
    depois=$(contar_migrations)
    if [ -z "$depois" ]; then
        echo "SEM ROLLBACK: contagem de migrations ilegível; a produção fica em manutenção."
        exit "$status"
    fi
    if [ "$depois" != "$antes" ]; then
        echo "SEM ROLLBACK: migration nova aplicada; a produção fica em manutenção."
        exit "$status"
    fi
fi

echo "Voltando $ambiente para $anterior..." >&2

# Uma volta só: se o deploy do anterior também falhar, vale o `finish` do script dele (a produção fica
# em manutenção; o staging sai dela mostrando o erro).
if git checkout -f -B "$branch" "$anterior" && bash "$script"; then
    echo "ROLLBACK: $ambiente voltou para $anterior."
elif [ "$ambiente" = producao ]; then
    echo "ROLLBACK FALHOU: producao; veja no log se ficou em manutenção."
else
    echo "ROLLBACK FALHOU: staging fora da manutenção, mostrando o erro."
fi

exit "$status"
