# Simulador do lmkd (Low Memory Killer do Android 14)

Trabalho Prático III de Sistemas Operacionais (IFRS).

**Grupo 10:** Paulo Vinicius Dornelles e Enrico Coelho

## 1. Sistema operacional e mecanismo

- **Sistema operacional:** Android 14 (API 34), código aberto do AOSP.
- **Configuração estudada:** kernel Linux 6.1 (GKI android14-6.1), dados do usuário em F2FS, partições do sistema em EROFS e lmkd no modo de limites de memória livre (`ro.lmk.use_minfree_levels=true`).
- **Mecanismo:** encerramento de processos sob pressão de memória, feito pelo lmkd (*low memory killer daemon*).

## 2. Objetivo da simulação

Mostrar como o Android decide qual processo encerrar quando a memória está acabando. A regra simulada é:

1. cada processo recebe uma nota (`oom_score_adj`);
2. a memória livre é comparada com três limites, e o menor limite atingido define a nota mínima;
3. o processo de maior nota é escolhido, desde que a nota dele não seja menor que a mínima;
4. esse processo é encerrado e tudo se repete, até a memória ficar acima dos limites ou não haver mais quem encerrar.

## 3. Linguagem e dependências

HTML, CSS e JavaScript puro. Não usa nenhuma biblioteca e não precisa de internet. Só é necessário um navegador (testado no Google Chrome).

## 4. Instalação e execução

Não precisa instalar nada. Baixe a pasta e abra o arquivo `index.html` com dois cliques.

| Arquivo | O que faz |
|---|---|
| `index.html` | Estrutura da página |
| `estilo.css` | Aparência |
| `simulador.js` | O mecanismo: notas, listas, limites e escolha da vítima |
| `cenarios.js` | Entradas dos cenários prontos |
| `tela.js` | Lê os formulários e desenha o resultado |

## 5. Parâmetros de entrada

| Parâmetro | Padrão | Regra |
|---|---|---|
| RAM total (MB) | 1000 | Inteiro, pelo menos 350 + o limite alto |
| Limite crítico (MB) | 72 | Inteiro, menor que o médio |
| Limite médio (MB) | 108 | Inteiro, menor que o alto |
| Limite alto (MB) | 144 | Inteiro, maior que o médio |
| Desempate | Há mais tempo sem uso | Há mais tempo sem uso ou mais pesado |
| Nome do app | | De 1 a 20 caracteres, sem repetir |
| Tamanho do app (MB) | | Inteiro de 1 a 999999 |
| Toca música | não | Com música, o app em segundo plano recebe nota 200 |

Os 350 MB são do sistema (250) e do launcher (100), que já começam na memória.

Entradas inválidas são recusadas com uma mensagem, e o estado da simulação não muda: texto no lugar de número, zero, negativo, número quebrado, nome vazio, repetido ou reservado, limites fora de ordem e RAM pequena demais.

## 6. Estruturas de dados

| No simulador | O que guarda | No lmkd real |
|---|---|---|
| `processos` | Vetor de processos, cada um com nome, MB, tipo, música, nota e último uso | `struct proc` |
| `listas` | Uma lista de processos para cada nota. O primeiro é o mais recente e o último é o mais antigo | `procadjslot_list`, com 2001 listas, para as notas de -1000 a 1000 |
| `limites` | Três linhas com a memória livre e a nota mínima | `lowmem_minfree` e `lowmem_adj` |
| `historico` | As ações e os passos mostrados na tela | Não existe no real |

Notas usadas:

| Nota | Estado |
|---:|---|
| 900 | Em cache |
| 700 | Anterior (o último app usado antes do atual) |
| 600 | Launcher |
| 200 | Perceptível (música em segundo plano) |
| 0 | Primeiro plano (app na tela) |
| -900 | Sistema, nunca é escolhido |

Limites padrão:

| Memória livre abaixo de | Nota mínima |
|---:|---:|
| 144 MB | 900 |
| 108 MB | 200 |
| 72 MB | 0 |

## 7. Exemplos de uso e resultados esperados

Os botões de **Cenários prontos** executam os exemplos abaixo. Também é possível digitar tudo à mão. A base de todos é abrir, nesta ordem: WhatsApp 120, Instagram 150, Spotify 80 (com música), Chrome 130 e Câmera 60.

### Cenário 1: funcionamento normal

RAM 1000, desempate por tempo sem uso.

| Ação | Memória livre | Resultado |
|---|---:|---|
| Abrir WhatsApp | 530 | aberto |
| Abrir Instagram | 380 | aberto |
| Abrir Spotify | 300 | aberto |
| Abrir Chrome | 170 | aberto |
| Abrir Câmera | 110 | abaixo de 144: encerra o WhatsApp |
| Final | 230 | acima de todos os limites |

### Cenário 2: variação de parâmetros

| Mudança | Encerrados | Memória livre no fim |
|---|---|---:|
| Desempate pelo mais pesado | Instagram | 260 |
| RAM de 900 MB | WhatsApp e Instagram | 280 |

### Cenário 3: situação limite

Continua do cenário 1, abrindo um Jogo de 500 MB.

| Memória | Encerrado | Nota |
|---|---|---:|
| faltam 270 | Instagram | 900 |
| faltam 120 | Chrome | 900 |
| 10 livres | Câmera | 700 |
| 70 livres | Launcher | 600 |
| 170 livres | ninguém, o jogo abre | |

Depois, abrir um Editor de 900 MB: o jogo e o Spotify são encerrados, ainda faltam 150 MB e o pedido é negado (falha de alocação). Restam o sistema e 750 MB livres.

## 8. Limitações e simplificações

| Android real | Simulador | Por quê |
|---|---|---|
| Por padrão, usa PSI (tempo parado esperando memória) | Usa limites de memória livre | O lmkd também tem esse modo, e ele dá para conferir na mão |
| No modo de limites, compara a memória livre e o cache de arquivos | Compara só a memória livre | O simulador não tem cache de arquivos |
| Seis limites | Três limites, com os valores base do AOSP | Menos níveis, com o mesmo princípio |
| Vários níveis de nota | Seis níveis | São os necessários para mostrar a regra |
| Apps em cache com notas de 900 a 999 | Todos com 900 | Para o desempate ficar visível |
| Com nota 200 ou menor, sai sempre o mais pesado | Vale o critério escolhido | Para ter uma regra só |
| O app pede memória aos poucos | Pede tudo de uma vez | Para mostrar cada decisão |
| Antes de encerrar, o kernel descarta e comprime páginas | Vai direto para o encerramento | O foco é o lmkd |
| O launcher volta quando o usuário sai do app | Só volta ao reiniciar a simulação | Não há tela inicial no simulador |
| Ao fechar um app, o usuário volta para a tela inicial | O app usado antes vai para a tela | Mesmo motivo |

O sistema e o launcher têm tamanho fixo. Os tamanhos dos aplicativos são ilustrativos, e não medidas reais.

## 9. Referências

- AOSP. [Low memory killer daemon](https://source.android.com/docs/core/perf/lmkd).
- AOSP. [Código do lmkd, branch android14-release](https://android.googlesource.com/platform/system/memory/lmkd/+/refs/heads/android14-release/) (`lmkd.cpp`, `reaper.cpp` e `README.md`).
- AOSP. [ProcessList.java, branch android14-release](https://github.com/aosp-mirror/platform_frameworks_base/blob/android14-release/services/core/java/com/android/server/am/ProcessList.java).
- AOSP. [Architecture overview](https://source.android.com/docs/core/architecture).
- AOSP. [Android common kernels](https://source.android.com/docs/core/architecture/kernel/android-common).
- Android Developers. [Memory allocation among processes](https://developer.android.com/topic/performance/memory-management).
- Android Developers. [Processes and app lifecycle](https://developer.android.com/guide/components/activities/process-lifecycle).
- Android Developers. [kswapd and lmkd interaction](https://developer.android.com/topic/performance/memory/guide/kswapd-lmkd-interaction).
