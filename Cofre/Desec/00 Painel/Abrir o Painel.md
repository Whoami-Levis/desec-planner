# Abrir o painel

Abra o arquivo `index.html`, na raiz do projeto, no navegador. Se preferir um endereço local, rode `python -m http.server` na raiz e acesse <http://localhost:8000/>.

O painel calcula a data de término, distribui os módulos por semana e mostra o grafo. O progresso marcado no painel fica no navegador; as marcações deste cofre ficam nas notas. Os dois não se sincronizam.

Os dados de origem estão em `data/planner.json`. Para recriar esta pasta, rode `python scripts/build.py` na raiz do projeto.
