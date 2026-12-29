# Histórico de versões

## v34 – 28/12/2026
- **SJRG (Rio Grande) acima de 400 ft:** a mais de 8 km (e até 20 km) agora aparece como "confirmar no SARPAS", igual aos outros aeródromos. Antes aparecia como "Longe".
- **Coordenada em graus no resultado:** não mostra mais 60 segundos (29°38'60"S agora é 29°39'00"S). Era só na exibição.

## v33 – 28/12/2026
- **Trocar a altura entre metros e pés não muda mais o resultado:** antes o número era arredondado na troca (121,93 m virava 400 ft, e o prazo caía de 8 dias para 30 minutos). Agora vira 400,033 ft, e ao voltar para metros o valor é o mesmo. As explicações mostram a altura sem arredondar.
- **Termo com duas medidas quase iguais na mesma unidade** (ex.: "raio de 100 m a 102 m"): usa sempre a maior e avisa. A folga de 3% ficou só para a mesma medida escrita em duas unidades, como "0,054 NM (100 m)".
- O cálculo das FRZ não mudou.

## v32 – 28/12/2026
- **SJRG (Rio Grande) – a área inteira do voo é considerada:** antes só o centro contava, e um círculo ou polígono grande que chegava ao aeródromo podia dar "não entra". Agora, se qualquer parte da área fica a menos de 8 km do aeródromo, o resultado é "indefinido – confirmar no SARPAS".
- **Altura vazia ou zero não é mais aceita:** a página pede a altura antes de mostrar o resultado (antes calculava como 0 ft). O campo continua abrindo zerado. O raio vazio também é avisado; raio 0 continua valendo (só o ponto).
- As tabelas e as regras das FRZ não mudaram.

## v31 – 28/12/2026
Correções no leitor do Termo (podiam dar um "não entra" errado):
- **Raio ou altura com espaço no milhar:** "1 200 m" era lido como 200 m, e "1 000 m" como zero. Agora são lidos inteiros, com aviso para conferir.
- **Altura colada na sigla:** "300ftAGL" e "120mAGL" eram ignorados. Agora são lidos.
- **Segundos da coordenada:** em "29°30:36S" os segundos eram descartados. Agora são lidos; com outro separador (barra, ponto e vírgula, traço…) a coordenada é recusada com aviso.
- **Novo aviso** quando sobra, nos campos de altura ou limite lateral, um número que a página não entendeu.
- O cálculo das FRZ não mudou.

## v30 – 25/12/2026
Conferência das regras da página com o texto da ICA 100-40/2026 (tabelas das Figs. 2 e 4 e Arts. 25, 28, 29, 32, 56 e 57: certos). Ajustes:
- **Correção – prazo da Aérea Especial:** voo que começa a mais de 4 dias do pedido agora aparece como "não aceito" (Art. 56, IV). Antes dizia "Prazo OK".
- Aérea Especial acima de 400 ft: aviso do limite e da exceção (Arts. 44, § 1º, V, e 45); o prazo aparece como "a confirmar".
- Entorno de estrutura: aviso de que só vale até 30 m do obstáculo e 5 m acima dele (Art. 7º, XLII).
- Resultado "não entra": agora diz ali mesmo o que não é conferido (FRZ de áreas de segurança, Rota Especial de Helicóptero, TRA/TSA e áreas temporárias).
- Texto da dispensa do Termo: além da Área Adequada, a Organização Regional pode dispensar ou substituir (Art. 61, III).
- O cálculo das FRZ não mudou.

## v29 – 25/12/2026
- **Ordem das caixas** (pedido do Marcelo): "Dados do voo" fica em primeiro e a leitura do Termo em segundo.
- **Ler print ou foto**: o mesmo botão do Termo aceita imagem (no computador, também Ctrl+V). A página procura as coordenadas, lê a imagem duas vezes e marca em amarelo onde as leituras não batem. Tudo no próprio aparelho, com conferência obrigatória. Print do próprio Termo aproveita também altura e raio.
- **Aviso de nova emenda da AIP**: faixa no alto da página a partir de 7 dias antes da próxima data AIRAC (ciclo de 28 dias) e, depois dela, aviso de "atualização pendente" (também no resultado) até os dados serem trocados. A conta é pela data, a página não consulta o AISWEB.
- Leitor de coordenadas: longitude no fim de uma linha não se junta mais com a latitude da linha de baixo (quando faltava uma latitude, podia misturar dois pontos).
- O cálculo das FRZ não mudou.

## v28 – 25/12/2026
- **Pontos fora de sequência sem cruzamento** (observado pelo Marcelo): quando o traço vai até um ponto e volta quase pelo mesmo caminho, formando uma ponta muito fina, ela aparece em **laranja** no desenho, com aviso e sugestão de ordem quando a troca com um ponto vizinho resolve.
- É só um aviso: se a área for assim mesmo, dá para verificar. Vale para a conferência do Termo e para o polígono feito à mão.
- O cálculo das FRZ não mudou.

## v27 – 25/12/2026
- **Área com linhas cruzadas agora aparece desenhada** (pedido do Marcelo): na conferência do Termo há um mapa pequeno com os pontos numerados, e as linhas que se cruzam ficam em **vermelho**. O mesmo desenho aparece no mapa das FRZ, também no polígono feito à mão.
- A mensagem diz quais linhas se cruzam (ex.: "a linha 6-7 cruza com a linha 8-1").
- Botões **▲ ▼** para mudar a ordem dos pontos; o desenho muda na hora. Quando só uma troca de pontos vizinhos resolve, a página sugere essa ordem, e o usuário decide.
- Termo sem raio informado, com 3 pontos ou mais: as coordenadas são tratadas como pontas de uma área, com aviso.
- O cálculo das FRZ não mudou.

## v26 – 25/12/2026
- **Ler Termo de Coordenação (PDF):** botão novo que lê os campos 15 a 22 do Termo (limites, coordenadas, objetivo, período, horários, tipo) e mostra tudo para conferir antes de verificar. Os campos são achados pelo nome, porque a numeração muda de um Termo para outro.
- O PDF é lido no próprio aparelho e não é enviado para nenhum site. Precisa de internet para carregar o leitor (pdf.js e, para PDF escaneado, tesseract.js).
- **PDF escaneado:** os números são reconhecidos pela imagem. O campo das coordenadas é lido duas vezes e a página mostra a imagem para comparar.
- **Vários voos no mesmo Termo:** cada ponto tem o seu resultado numa lista, e todos aparecem numerados no mapa.
- **Colar várias coordenadas de uma vez** (Termo, e-mail, WhatsApp).
- **Polígono com linhas cruzadas em "X":** com 4 pontos, o leitor corrige a ordem e avisa; no polígono marcado à mão, o resultado mostra um aviso.
- O cálculo das FRZ não mudou. Testes novos em `testes/teste-termo.js`, com coordenadas fictícias.

## v25 – 23/12/2026
- **Aviso do voo recreativo ampliado para área restrita:** em teste do Marcelo no SARPAS (23/12/2026, área restrita SBR520 SEPÉ, 20 m de altura, raio de 200 m), o voo recreativo também foi negado automaticamente. O aviso agora aparece quando o voo entra em FRZ ou toca área restrita.
- O resultado continua "Termo de Coordenação obrigatório" (ICA 100-40, Arts. 28 e 29, II). O cálculo não mudou.

## v24 – 23/12/2026
- **Novo aviso para voo recreativo em FRZ:** quando o tipo é Recreativa e o voo entra em FRZ, a página avisa que o SARPAS negou automaticamente um voo assim no teste de 15/12/2026 (SBSM), sem análise humana.
- O resultado continua "Termo de Coordenação obrigatório" (ICA 100-40, Art. 28). Nenhum artigo da ICA 100-40/2026 proíbe voo recreativo em FRZ: a negativa é comportamento do sistema SARPAS. O cálculo das FRZ não mudou.
- Não testado no SARPAS: voo recreativo em área restrita. Por isso o aviso só aparece para FRZ.

## v23 – 16/12/2026
- **Correção (área em círculo):** até a v22 o círculo era testado só no centro e em 2 anéis de 24 pontos (um a cada 15°). Se a FRZ encostasse na borda **entre** dois pontos, o verificador dizia "não entra" e o SARPAS dizia "entra". Agora o círculo é testado como o polígono: borda a cada 5 m (ou menos) e uma grade no interior, e vale o pior caso.
- Caso real achado no teste: círculo de 300 m perto da cabeceira 29 da SBSM, a 250 ft – a borda toca o setor G (FRZ a partir de 100 ft); a v22 dava "não entra", a v23 dá "Termo de Coordenação obrigatório". Novo teste em `testes/teste-frz.js`.
- As áreas proibidas/restritas/perigosas não mudam: já eram calculadas de forma exata.

## v22 – 15/12/2026
- Removido o quadro "Dados para o SARPAS" (ditado por voz e botão "Copiar para o SARPAS") das v20 e v21, por decisão do Marcelo: sem o computador ligado ele não resolve, e o objetivo é usar tudo pelo celular. A página volta a ser igual à v19 (só muda o número da versão).

## v21 – 15/12/2026
- **Correção:** o botão "Copiar para o SARPAS" usava os dados da última vez em que se clicou em Verificar; se a altura ou o raio fossem mudados depois, o texto saía com os valores antigos (ex.: 0 ft e 0 m). Agora o botão refaz a verificação com o que está nos campos no momento da cópia.
- O botão avisa se faltar a altura (o SARPAS não aceita 0) ou se o raio do círculo for menor que 5 m (mínimo do SARPAS).

## v20 – 15/12/2026
- **Quadro "Dados para o SARPAS"**: campo para falar (botão 🎤, ditado em português no Chrome/Edge) ou digitar o que o verificador não tem – aeronave, perfil, nome da operação, datas e horários. No iPhone, usar o microfone do teclado. O texto fica guardado neste navegador.
- **Botão "Copiar para o SARPAS"**: junta a área (círculo ou polígono, em graus/minutos/segundos com 2 casas), ponto de referência, altura em ft e m, datas, o texto falado e o resultado do verificador, na ordem das etapas do SARPAS. É para colar na conversa com o Claude, que preenche o SARPAS no Chrome do Marcelo até a tela de verificação. O envio final é sempre do Marcelo (ICA 100-40, Art. 58).
- Etapas do SARPAS (mapeadas em 15/12/2026): Dados → Local → Ref. → Altura → Datas → Períodos → (Docs, só aeronave profissional) → Verif.

## v19 – 26/11/2026
- **Ícone próprio** (anéis das FRZ com um drone branco), na aba do navegador e quando o site é instalado como app no computador (Edge: ⋯ → Aplicativos → "Instalar este site como um aplicativo"; Chrome: ⋮ → Transmitir, salvar e compartilhar → "Criar atalho…" → "Abrir como janela") ou adicionado à tela inicial do celular.
- Arquivos novos: `manifest.webmanifest` (nome e cores do app), pasta `icones/` e `ferramentas/gerar-icones.js` (gera os ícones).

## v18 – 25/11/2026
- **SBSM: a RWY 02/20 voltou a ser considerada** nas FRZ (ZEA e ZAD), para o resultado ficar igual ao do SARPAS. A pista está fechada (SUP N0057, até 26/04/2029), mas o SARPAS continua usando ela. Decisão do Marcelo. Cabeceiras: 02 S29°43'17" W053°41'19" · 20 S29°42'28" W053°41'17" (AISWEB).

## v17 – 25/11/2026
- A **altura** abre **zerada** (antes vinha 200 ft), igual aos outros campos. O botão "Limpar dados" também volta a altura para 0.

## v16 – 25/11/2026
- **Mapa em tela cheia:** botão ⛶ no canto do mapa (abaixo do + e –). Para sair, toque no ✕ (ou use a tecla Esc / o botão voltar). No iPhone, onde o navegador não tem tela cheia de verdade, o mapa ocupa a janela inteira.

## v15 – 23/11/2026
- **Botão "📍 Usar minha localização atual"** (formato Círculo): pega a posição do aparelho (GPS do celular), coloca no campo da coordenada e já faz a verificação. Assim dá para saber na hora se o local onde você está fica em FRZ ou em área proibida/restrita.
- No formato Polígono, o botão **"📍 Marcar ponto na minha localização"** acrescenta um ponto onde você está (útil para andar pelos cantos da área).
- A página mostra a hora e a **precisão** da localização (± metros), avisa quando a precisão está baixa (mais de 100 m) e desenha um círculo azul com essa precisão no mapa.
- O navegador pede permissão na primeira vez. Se a permissão for negada, ou se o GPS estiver desligado, aparece uma mensagem explicando o que fazer.

## v14 – 19/11/2026
- **Filtro das áreas (EAC) agora só muda o mapa.** Por decisão do Sgt Marcelo, o resultado considera sempre todas as áreas proibidas, restritas e perigosas, mesmo as desligadas no filtro. Antes, uma área desligada saía do resultado e aparecia só como aviso.
- Na tabela, a área desligada aparece com a nota "(oculta no mapa)". O aviso do filtro foi reescrito para dizer que ela foi considerada.

## v13 – 19/11/2026
- **Área do voo em polígono**, como no SARPAS ("Formato → Polígono"). No topo do formulário há a escolha **Círculo** (ponto + raio, como antes) ou **Polígono**.
- No polígono, cada clique no mapa marca um ponto (1, 2, 3…). Também dá para digitar as coordenadas, uma por linha, nos mesmos formatos do círculo. Há botões "Desfazer último ponto" e "Apagar pontos". A página mostra a área em m² e km².
- Cálculo das FRZ no polígono: considera o contorno inteiro (pontos a cada 5 m ou menos) e o interior, e usa a parte mais crítica, como já era feito no círculo.
- Áreas P/R/D no polígono: a interseção é calculada pelos lados do polígono, então um polígono que só encosta na área também conta.
- Prazo de antecedência: a regra de "área maior que 100 km²" (Art. 57, II, "c") usa a área do polígono.
- Área conferida com o print do SARPAS de 19/11/2026: o verificador dá 1.073.966 m² e o SARPAS 1.076.378 m² (1,08 km²). A diferença de 0,2% vem do modelo da Terra usado no cálculo e não muda a regra dos 100 km².

## v12 – 19/11/2026
- O Sgt Marcelo abriu a v11 e ainda viu o satélite e os nomes de cidades. O site publicado estava certo; o navegador tinha mostrado uma cópia antiga guardada (cache).
- A página agora pede ao navegador para não guardar cópia antiga, e os arquivos frz.js e eac-rs.js levam o número da versão no endereço (?v=12). Assim, cada versão nova é baixada de novo.

## v11 – 19/11/2026
- O mapa abre no **Mapa de ruas**, com "Nomes de cidades" desligado. O satélite e os nomes continuam no botão de camadas.
- **Coordenada sem símbolos**, fácil de digitar no celular: `295344S 0535522W` (GGMMSS e GGGMMSS, também com decimais nos segundos), `2953S 05355W` (GGMM) ou só `295344 0535522` (nesse caso o verificador considera Sul e Oeste e avisa). O formato com ° ' " continua aceito.

## v10 – 19/11/2026
- Inclui as mudanças da v9 (não publicada separadamente).
- **Altura em pés ou metros:** ao lado do campo "Altura máxima" há um seletor pés (ft) / metros (m). O cálculo continua em pés, porque as tabelas da ICA 100-40 estão em ft (1 ft = 0,3048 m). Ao trocar a unidade, o número do campo é convertido, e a escolha fica lembrada neste navegador.
- Os campos de altura e raio aceitam qualquer número (antes o navegador podia recusar, por exemplo, 105 ft ou raio 120 m).
- Conferido com prints do SARPAS (SBSM, 10 ft, raio 100 m): ponto no setor F da ZAD → SARPAS "Não aceito – ZAD SBSM" e verificador "Entra".
- Conferido também: ponto no setor G da ZAD da SBSM (−29,70827, −53,74538, 3.915 m da cabeceira 11, piso 100 ft) a 105 ft → SARPAS "Não aceito – ZAD SBSM" e verificador "Entra".

## v9 – 19/11/2026
- SBSM: a RWY 02/20 (fechada pelo SUP N0057 até 26/04/2029) continua **fora** do cálculo, por decisão do Sgt Marcelo.
- O aviso da SBSM agora diz que o SARPAS ainda considera a 02/20 e pode mostrar conflito a mais.

## v8 – 19/11/2026
- **Regra da altura conferida no SARPAS** (prints de 19/11/2026, ponto no setor B da SBSM): a 100 ft o SARPAS deu "Aprovação automática"; a 105 ft deu conflito com FRZ e Termo de Coordenação obrigatório.
- A regra passou de "altura ≥ piso" para **"altura > piso"** (voar exatamente na altura do anel não entra). No anel A/F (desde o solo) qualquer voo entra.
- Último anel (E/J): até 400 ft não entra; acima de 400 ft fica "confirmar no SARPAS".
- Textos da página explicam o caso "exatamente no piso".

## v7 – 19/11/2026
- Comparado com o SARPAS (print de 19/11/2026, ponto em Santa Maria a 390 ft, heliponto SDWY): a detecção de FRZ coincide; o "Não aceito" do SARPAS vinha do **prazo de antecedência**.
- Novo campo opcional **"Início do voo"** e quadro **"Prazo de antecedência"** (ICA 100-40, Arts. 56 e 57): 30 min / 4 dias / 8 dias conforme o caso; avisa "SARPAS: não aceito – prazo insuficiente", início no passado, pedido com mais de 90 dias e área proibida (Art. 56, V).

## v6 – 19/11/2026
- **Filtro das áreas (EAC)**: liga/desliga por tipo (Proibidas, Restritas, Perigosas) e área por área, com busca e botões "Ligar todas", "Desligar todas" e "Desligar as mediante NOTAM".
- Área desligada some do mapa e não entra na verificação; se o voo tocar uma área desligada, a página avisa ("Filtro: ... não foi considerada").
- A escolha fica guardada neste navegador.

## v5 – 19/11/2026
- **Áreas proibidas (P), restritas (R) e perigosas (D)** – ICA 100-40, Art. 29: 63 áreas que tocam o RS, extraídas da AIP Brasil, ENR 5.1 (emenda AIRAC A 25/2026, efetiva 24 DEC 2026), conferidas com a carta ENRC L1 (29 OCT 2026).
  - P → "OPERAÇÃO PROIBIDA" (Art. 29, I); R → Termo de Coordenação obrigatório (Art. 29, II); D → aviso, TCo dispensado (Art. 29, III).
  - Limite inferior GND/AGL comparado com a altura do voo; limite em AMSL → "confirmar" (depende do terreno), a não ser que comece acima de 4.600 ft + altura do voo; limite em FL → não afeta drones.
- Mapa: áreas P/R/D desenhadas (camada que pode ser ligada/desligada), com nome e limites ao passar o mouse.
- Novo arquivo `eac-rs.js` (dados) e `ferramentas/extrair-eac.js` (gera os dados a partir do PDF da AIP).
- Testes: 6 casos de áreas P/R/D.

## v4 – 19/11/2026
- **Helipontos**: 35 helipontos do RS (AISWEB/ROTAER, 19/11/2026) com FRZ de heliponto (ZEH – ICA 100-40, Art. 15, Fig. 4). Heliponto IFR usa a coluna 1 nas operações padrão/recreativa/etc.; heliponto VFR usa sempre a coluna 2.
- **Último anel (E/J)**: conferido nas vistas de perfil da ICA 100-40/2026 (Figs. 3 e 5) – a FRZ começa em 400 ft nesse anel. Abaixo de 400 ft o resultado é "não entra"; só com 400 ft ou mais fica "confirmar no SARPAS" (acima de 400 ft já vale a segregação do Art. 25).
- Aviso da nota (4) das Figs. 2 e 4 para operação no entorno de estrutura (afastamento mínimo de 500 m do aeroporto / 200 m do heliponto).
- Mapa: helipontos marcados com "H" e anéis da ZEH; aeródromos/helipontos próximos desenhados juntos.
- Testes: 6 novos casos de helipontos.
- Botão **"Limpar dados"**: volta todos os campos ao início (coordenada, altura 200 ft, raio 0, Recreativa) e apaga o resultado e o ponto do mapa.

## v3 – 19/11/2026
- Mapa com **imagem de satélite** (Esri) e opção de mapa de ruas (OpenStreetMap), com zoom e arrastar (biblioteca Leaflet).
- FRZ desenhadas por cima do satélite, com controle de transparência ("Cor das FRZ").
- Pistas e nomes dos aeródromos no mapa; ponto do voo e raio da área marcados.
- Sem internet, a página volta a usar o mapa desenhado simples da v2.
- Lógica de cálculo (frz.js) sem mudanças.

## v2 – 19/11/2026
- Escala do mapa até ± 50 km (opções de 20, 30 e 50 km).
- Barra de escala ajustada automaticamente.

## v1 – 19/11/2026
- Primeira versão: verificação de FRZ de aeródromos do RS (ZEA/ZAD, ICA 100-40 Art. 14).
- Conclusão sobre Termo de Coordenação (Art. 28), avisos dos Arts. 25 e 32.
- Mapa desenhado das FRZ; entrada de coordenada decimal ou GMS, ou clique no mapa.
- 10 aeródromos cadastrados (dados AISWEB 19/11/2026).
