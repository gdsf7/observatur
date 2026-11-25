set -e 

# Derruba os containers de staging e apaga os volumes associados a eles (limpando banco de dados e dados armazenados).
docker compose -f docker-compose.staging.yml down -v

echo "Ambiente de testes (Staging) encerrado e limpeza do banco de dados concluída!"
