#!/usr/bin/env bash
#
# Teste do deploy-com-rollback.sh: roda o script de verdade numa pasta temporária,
# com deploy.sh/deploy-staging.sh falsos na pasta e `git`/`docker` falsos no PATH. Cada falso registra
# a chamada num log; o cenário confere o log, a linha impressa e o código de saída. Um cenário por
# situação do rollback, mais as variantes de staging dos cenários 1 e 3. O cenário 2 do Mercado Forte
# (produção que falha só no SSR) não existe aqui: o observatur não tem SSR.
#
#   bash tests/deploy/deploy-com-rollback.test.sh
set -uo pipefail

raiz=$(cd "$(dirname "$0")/../.." && pwd)
alvo="$raiz/deploy-com-rollback.sh"

ANTERIOR=1111111
NOVO=2222222
falhas=0

# rodar <ambiente> <deploy novo: passa|falha> <deploy anterior: passa|falha>
#       <anterior igual ao novo: sim|nao> <contagens, uma por chamada; x = ilegível>
# Deixa em $log as chamadas, em $saida o que o script imprimiu, em $codigo a saída dele, em $trava se
# storage/framework/deploy.lock continua existindo (existe|ausente) e em $fase o commit em que o repo
# falso ficou (novo = não voltou; anterior = o git checkout rodou).
rodar() {
    local ambiente=$1 novo=$2 anterior=$3 igual=$4 contagens=$5 dir prev
    dir=$(mktemp -d)
    mkdir -p "$dir/bin" "$dir/storage/framework"
    touch "$dir/storage/framework/deploy.lock"
    echo novo >"$dir/fase"
    tr ' ' '\n' <<<"$contagens" | sed '/^$/d' >"$dir/contagens"

    cat >"$dir/bin/git" <<'FALSO'
#!/usr/bin/env bash
case "$1" in
    rev-parse) echo "$FALSO_HEAD" ;;
    checkout) echo "git $*" >>"$FALSO_DIR/log"; echo anterior >"$FALSO_DIR/fase" ;;
    *) echo "git inesperado: $*" >>"$FALSO_DIR/log"; exit 1 ;;
esac
FALSO

    cat >"$dir/bin/docker" <<'FALSO'
#!/usr/bin/env bash
echo contagem >>"$FALSO_DIR/log"
valor=$(head -n1 "$FALSO_DIR/contagens")
sed -i '1d' "$FALSO_DIR/contagens"
[ "$valor" = x ] && exit 1
echo "$valor"
FALSO

    cat >"$dir/deploy.sh" <<'FALSO'
fase=$(cat "$FALSO_DIR/fase")
echo "deploy $fase" >>"$FALSO_DIR/log"
if [ "$fase" = novo ]; then resultado=$FALSO_NOVO; else resultado=$FALSO_ANTERIOR; fi
case "$resultado" in
    passa) exit 0 ;;
    *) exit 1 ;;
esac
FALSO
    # Como o `finish` do deploy-staging.sh de verdade, o falso do staging apaga o lock em toda saída:
    # um script que lesse o lock também no staging nunca faria rollback lá, e os cenários 3b, 9 e 10
    # pegam isso.
    cat >"$dir/deploy-staging.sh" <<'FALSO'
fase=$(cat "$FALSO_DIR/fase")
echo "deploy $fase" >>"$FALSO_DIR/log"
rm -f storage/framework/deploy.lock
if [ "$fase" = novo ]; then resultado=$FALSO_NOVO; else resultado=$FALSO_ANTERIOR; fi
[ "$resultado" = passa ]
FALSO
    chmod +x "$dir/bin/git" "$dir/bin/docker"

    prev=$ANTERIOR
    [ "$igual" = sim ] && prev=$NOVO

    saida=$(cd "$dir" && PATH="$dir/bin:$PATH" FALSO_DIR="$dir" FALSO_HEAD="$NOVO" \
        FALSO_NOVO="$novo" FALSO_ANTERIOR="$anterior" bash "$alvo" "$ambiente" "$prev" 2>/dev/null)
    codigo=$?
    log=$(cat "$dir/log" 2>/dev/null)
    if [ -e "$dir/storage/framework/deploy.lock" ]; then trava=existe; else trava=ausente; fi
    fase=$(cat "$dir/fase")
    rm -rf "$dir"
}

# conferir <nome> <log esperado, linhas separadas por |> <linha esperada> <saída: 0|erro> [sem-volta]
# Com `sem-volta` (produção que fica em manutenção), confere também que a trava continua existindo e que
# o commit não mudou: um `rm -f` da trava no script, ou um checkout, passaria despercebido sem isso.
conferir() {
    local nome=$1 log_esperado saida_esperada=$3 codigo_esperado=$4 sem_volta=${5:-} ok=true
    log_esperado=$(tr '|' '\n' <<<"$2")
    [ "$log" = "$log_esperado" ] || ok=false
    [ "$saida" = "$saida_esperada" ] || ok=false
    if [ "$codigo_esperado" = 0 ]; then [ "$codigo" -eq 0 ] || ok=false; else [ "$codigo" -ne 0 ] || ok=false; fi
    if [ "$sem_volta" = sem-volta ]; then
        [ "$trava" = existe ] || ok=false
        [ "$fase" = novo ] || ok=false
    fi
    if $ok; then
        echo "ok   $nome"
    else
        falhas=$((falhas + 1))
        echo "FALHA $nome"
        echo "  log esperado: $(tr '\n' '|' <<<"$log_esperado")"
        echo "  log obtido:   $(tr '\n' '|' <<<"$log")"
        echo "  saída esperada: $saida_esperada"
        echo "  saída obtida:   $saida"
        echo "  código: $codigo (esperado: $codigo_esperado)"
        [ "$sem_volta" = sem-volta ] && echo "  trava: $trava (esperado: existe); commit: $fase (esperado: novo)"
    fi
}

rodar producao passa - nao "102"
conferir "1  produção, deploy passa" "contagem|deploy novo" "Deploy concluído." 0

rodar staging passa - nao ""
conferir "1b staging, deploy passa" "deploy novo" "Deploy concluído." 0

rodar producao falha - sim "102"
conferir "3  produção, anterior igual ao novo" "contagem|deploy novo" \
    "SEM ROLLBACK: commit anterior igual ao novo." erro sem-volta

rodar staging falha - sim ""
conferir "3b staging, anterior igual ao novo" "deploy novo" \
    "SEM ROLLBACK: commit anterior igual ao novo." erro

rodar producao falha - nao "x"
conferir "4  produção, contagem de antes ilegível" "contagem|deploy novo" \
    "SEM ROLLBACK: contagem de migrations ilegível; a produção fica em manutenção." erro sem-volta

rodar producao falha - nao "102 x"
conferir "5  produção, contagem de depois ilegível" "contagem|deploy novo|contagem" \
    "SEM ROLLBACK: contagem de migrations ilegível; a produção fica em manutenção." erro sem-volta

rodar producao falha - nao "102 103"
conferir "6  produção, migration nova aplicada" "contagem|deploy novo|contagem" \
    "SEM ROLLBACK: migration nova aplicada; a produção fica em manutenção." erro sem-volta

rodar producao falha passa nao "102 102"
conferir "7  produção, rollback" "contagem|deploy novo|contagem|git checkout -f -B main $ANTERIOR|deploy anterior" \
    "ROLLBACK: producao voltou para $ANTERIOR." erro

rodar producao falha falha nao "102 102"
conferir "8  produção, rollback falha" "contagem|deploy novo|contagem|git checkout -f -B main $ANTERIOR|deploy anterior" \
    "ROLLBACK FALHOU: producao; veja no log se ficou em manutenção." erro

rodar staging falha passa nao ""
conferir "9  staging, rollback" "deploy novo|git checkout -f -B develop $ANTERIOR|deploy anterior" \
    "ROLLBACK: staging voltou para $ANTERIOR." erro

rodar staging falha falha nao ""
conferir "10 staging, rollback falha" "deploy novo|git checkout -f -B develop $ANTERIOR|deploy anterior" \
    "ROLLBACK FALHOU: staging fora da manutenção, mostrando o erro." erro

if [ "$falhas" -gt 0 ]; then
    echo "$falhas cenário(s) falharam."
    exit 1
fi
echo "Todos os cenários passaram."
