/* Gerado por scripts/build.py a partir de data/planner.json. Não edite à mão. */
window.PLANNER = {
 "meta": {
  "id": "desec-planner",
  "titulo": "Planner Desec Pentest",
  "descricao": "Plano de estudos para a Formação Pentest Profissional da Desec Security: fases do plano oficial, aulas de cada módulo do curso, cronograma, preparação, glossário, grafo e cofre do Obsidian.",
  "autor": "Whoami-Levis",
  "repositorio": "https://github.com/Whoami-Levis/desec-planner",
  "url": "",
  "conferido_em": "2026-11-25",
  "tags": [
   "pentest",
   "desec",
   "estudos",
   "obsidian"
  ],
  "npp": {
   "conferido_em": "2026-11-26",
   "fontes": [
    {
     "arquivo": "Plano_de_estudos-NPP.pdf",
     "local": "fontes/ (não versionado: material do curso)",
     "o_que_e": "Plano de estudos oficial da Formação de Pentest Profissional: 12 semanas, com módulos, laboratórios práticos e conquistas. Uma página, só imagem; lido à mão.",
     "usado_para": "fases (uma por semana), laboratórios e conquistas"
    },
    {
     "arquivo": "Cronograma_Detalhado_NPP_DESEC-Aulas_v4.ods",
     "local": "fontes/ (não versionado: material do curso)",
     "o_que_e": "Planilha \"Cronograma NPP DESEC - Aulas\", v4: as aulas de cada módulo do curso, uma a uma, com a duração do vídeo.",
     "usado_para": "aulas de cada módulo do curso (título e duração), pelo campo planilha"
    }
   ],
   "totais": {
    "semanas_oficiais": 12,
    "blocos_na_planilha": 44,
    "itens": 546,
    "videos": 518,
    "video_s": 242257,
    "videos_segundo_a_planilha": 519
   },
   "notas": [
    "Onde o plano oficial e a planilha divergem na semana de um módulo do curso, vale o plano oficial.",
    "A planilha diz 519 vídeos; a contagem real é 518. A fórmula soma a coluna # inteira, e a linha do bloco 43 (Bônus) tem a marca 1.",
    "O PDF escreve \"Vulnerability Researsh\"; aqui está \"Vulnerability Research\".",
    "Avisos Legais (m01) não está na planilha e fica sem aulas listadas.",
    "Nomes e rótulos curtos das fases são do planner; o plano oficial só numera as semanas."
   ],
   "divergencias": [
    {
     "modulo": "m15",
     "semana_plano": 3,
     "semana_planilha": 4
    },
    {
     "modulo": "m16",
     "semana_plano": 3,
     "semana_planilha": 4
    },
    {
     "modulo": "m17",
     "semana_plano": 3,
     "semana_planilha": 4
    },
    {
     "modulo": "m18",
     "semana_plano": 4,
     "semana_planilha": 5
    }
   ]
  }
 },
 "fases": [
  {
   "id": "f1",
   "nome": "Fundamentos, sistemas e web",
   "curto": "Fundamentos",
   "semana": 1,
   "labs": [
    "Análise de Logs"
   ]
  },
  {
   "id": "f2",
   "nome": "Redes: TCP/IP e análise de protocolos",
   "curto": "Redes",
   "semana": 2,
   "labs": [
    "TCP/IP"
   ]
  },
  {
   "id": "f3",
   "nome": "Scripting e programação",
   "curto": "Programação",
   "semana": 3,
   "labs": [
    "Scripting Like a Pro I e II"
   ]
  },
  {
   "id": "f4",
   "nome": "Swiss Army Knife",
   "curto": "Swiss Army Knife",
   "semana": 4,
   "labs": [
    "Cenário: CTF"
   ]
  },
  {
   "id": "f5",
   "nome": "Information Gathering",
   "curto": "Info Gathering",
   "semana": 5,
   "labs": [
    "Information Gathering - I, II, III e 4"
   ]
  },
  {
   "id": "f6",
   "nome": "Scanning e mecanismos de defesa",
   "curto": "Scanning",
   "semana": 6,
   "labs": [
    "OSINT e SCANNING e Mecanismos de Defesa"
   ]
  },
  {
   "id": "f7",
   "nome": "Enumeração e vulnerabilidades",
   "curto": "Enumeração",
   "semana": 7,
   "labs": [
    "Enumeração",
    "Vulnerabilidades e Metasploit Framework"
   ]
  },
  {
   "id": "f8",
   "nome": "Senhas, hashes e pentest interno",
   "curto": "Senhas e AD",
   "semana": 8,
   "labs": [
    "Hashes e senhas, hashes linux",
    "Hashes windows, ambiente legado",
    "Pentest Interno"
   ]
  },
  {
   "id": "f9",
   "nome": "Força bruta, Assembly e buffer overflow",
   "curto": "Assembly e BOF",
   "semana": 9,
   "labs": [
    "Ataques de força Bruta"
   ]
  },
  {
   "id": "f10",
   "nome": "Exploits e mecanismos de proteção",
   "curto": "Exploits",
   "semana": 10,
   "labs": []
  },
  {
   "id": "f11",
   "nome": "Web Hacking",
   "curto": "Web Hacking",
   "semana": 11,
   "labs": [
    "Web Hacking"
   ]
  },
  {
   "id": "f12",
   "nome": "Pós-exploração e prática profissional",
   "curto": "Pós e profissão",
   "semana": 12,
   "labs": []
  }
 ],
 "modulos": [
  {
   "id": "m01",
   "fase": "f1",
   "nome": "Avisos Legais",
   "horas": 0.5,
   "aulas": []
  },
  {
   "id": "m02",
   "fase": "f1",
   "nome": "Apresentação",
   "horas": 1.5,
   "planilha": "1",
   "aulas": [
    {
     "t": "Novo Desec Academy",
     "s": 449
    },
    {
     "t": "Desec Awards e VLAB",
     "s": 414
    },
    {
     "t": "Plano de Estudos",
     "s": 0
    },
    {
     "t": "Comunidade Oficial",
     "s": 204
    },
    {
     "t": "Comunidade DESEC no DISCORD",
     "s": 0
    },
    {
     "t": "Suporte Oficial",
     "s": 106
    },
    {
     "t": "Ambiente Privado (VPN) e Reset VMs",
     "s": 394
    },
    {
     "t": "Configuração da Nova VPN 2024",
     "s": 190
    },
    {
     "t": "VPN tricks - Parte I",
     "s": 91
    },
    {
     "t": "VPN tricks - Parte II",
     "s": 820
    },
    {
     "t": "Ambiente Externo",
     "s": 181
    },
    {
     "t": "Sobre Documentação",
     "s": 1082
    }
   ]
  },
  {
   "id": "m03",
   "fase": "f1",
   "nome": "Introdução à Segurança da Informação",
   "horas": 3,
   "planilha": "2",
   "aulas": [
    {
     "t": "Introdução a Segurança da Informação",
     "s": 611
    },
    {
     "t": "Pilares da Segurança da Informação",
     "s": 913
    },
    {
     "t": "Riscos na internet (Prova de conceito)",
     "s": 725
    },
    {
     "t": "Principais Terminologias",
     "s": 642
    },
    {
     "t": "Profissionais x Criminosos",
     "s": 494
    },
    {
     "t": "Legislação para Crimes Cibernéticos",
     "s": 433
    },
    {
     "t": "Vulnerabilidades em Sistemas",
     "s": 272
    }
   ]
  },
  {
   "id": "m04",
   "fase": "f1",
   "nome": "Introdução ao Penetration Testing",
   "horas": 3,
   "planilha": "3",
   "aulas": [
    {
     "t": "Introdução ao Pentest",
     "s": 504
    },
    {
     "t": "Tipos de Testes de Segurança",
     "s": 770
    },
    {
     "t": "Modalidades de Pentest",
     "s": 484
    },
    {
     "t": "Metodologias de Pentest",
     "s": 527
    },
    {
     "t": "Preparando para ação (Clientes)",
     "s": 1162
    },
    {
     "t": "Exemplo: Processo de Venda de Pentest",
     "s": 478
    },
    {
     "t": "Exemplo: Execução de Pentest",
     "s": 851
    },
    {
     "t": "Exemplo de Proposta",
     "s": 0
    },
    {
     "t": "Exemplo de Proposta Comercial",
     "s": 0
    },
    {
     "t": "Desec Next Generation Pentesting",
     "s": 367
    },
    {
     "t": "Modelos de Documentos",
     "s": 0
    }
   ]
  },
  {
   "id": "m05",
   "fase": "f1",
   "nome": "Carreira em Pentest",
   "horas": 1.5,
   "planilha": "4",
   "aulas": [
    {
     "t": "Carreira em Pentest",
     "s": 363
    },
    {
     "t": "Onde trabalhar?",
     "s": 269
    },
    {
     "t": "Empreendendo em Pentest",
     "s": 352
    },
    {
     "t": "Dicas de carreira",
     "s": 483
    },
    {
     "t": "Iniciativa 01 - GitHub Desec Security",
     "s": 0
    }
   ]
  },
  {
   "id": "m06",
   "fase": "f1",
   "nome": "Virtualização e Sistemas Operacionais",
   "horas": 4,
   "planilha": "5",
   "aulas": [
    {
     "t": "Introdução a virtualização",
     "s": 427
    },
    {
     "t": "Exemplo prático de virtualização",
     "s": 503
    },
    {
     "t": "Sistemas Operacionais",
     "s": 671
    },
    {
     "t": "Preparando o Ambiente",
     "s": 169
    }
   ]
  },
  {
   "id": "m07",
   "fase": "f1",
   "nome": "Dominando o terminal do Linux",
   "horas": 12,
   "planilha": "6",
   "aulas": [
    {
     "t": "Instalando o kali Linux",
     "s": 364
    },
    {
     "t": "Introdução ao Terminal",
     "s": 929
    },
    {
     "t": "Gerenciando Usuários",
     "s": 580
    },
    {
     "t": "Gerenciando a Rede",
     "s": 639
    },
    {
     "t": "Editores de Texto",
     "s": 320
    },
    {
     "t": "Introdução ao Editor VIM",
     "s": 1872
    },
    {
     "t": "Trabalhando com pacotes",
     "s": 327
    },
    {
     "t": "Trabalhando com serviços",
     "s": 224
    },
    {
     "t": "Localizando arquivos",
     "s": 199
    },
    {
     "t": "Ganhando tempo (grep,awk,cut,sed)",
     "s": 584
    },
    {
     "t": "Aula de fixação",
     "s": 473
    }
   ]
  },
  {
   "id": "m08",
   "fase": "f1",
   "nome": "Dominando o prompt do Windows",
   "horas": 6,
   "planilha": "7",
   "aulas": [
    {
     "t": "Introdução ao prompt de comando",
     "s": 532
    },
    {
     "t": "Prompt de comando - Parte 2",
     "s": 223
    }
   ]
  },
  {
   "id": "m09",
   "fase": "f1",
   "nome": "Visão geral sobre WEB e HTTP",
   "horas": 6,
   "planilha": "8",
   "aulas": [
    {
     "t": "Overview sobre Web / HTTP",
     "s": 245
    },
    {
     "t": "Entendendo o lado do servidor",
     "s": 1033
    },
    {
     "t": "Entendendo o lado do cliente",
     "s": 806
    }
   ]
  },
  {
   "id": "m10",
   "fase": "f1",
   "nome": "Análise de Logs",
   "horas": 5,
   "planilha": "9",
   "aulas": [
    {
     "t": "Análise de Logs Like a Pro",
     "s": 1004
    },
    {
     "t": "Prática com VLAB",
     "s": 0
    },
    {
     "t": "Livro - TCP/IP para Pentesters",
     "s": 0
    }
   ]
  },
  {
   "id": "m11",
   "fase": "f2",
   "nome": "TCP/IP para Pentesters",
   "horas": 12,
   "planilha": "10",
   "aulas": [
    {
     "t": "Introdução as Redes TCP/IP",
     "s": 886
    },
    {
     "t": "Introdução as Redes TCP/IP (Prática)",
     "s": 487
    },
    {
     "t": "Protocolos de Redes",
     "s": 381
    },
    {
     "t": "Analisadores de Protocolos",
     "s": 141
    },
    {
     "t": "Protocolo Ethernet",
     "s": 276
    },
    {
     "t": "Protocolo ARP",
     "s": 193
    },
    {
     "t": "Estrutura do Protocolo ARP",
     "s": 597
    },
    {
     "t": "Protocolo IP",
     "s": 648
    },
    {
     "t": "Fragmentação de Pacotes IP",
     "s": 548
    },
    {
     "t": "Protocolo TCP",
     "s": 659
    },
    {
     "t": "3WHS - Three-way Handshake",
     "s": 215
    },
    {
     "t": "Encerrando a conexão",
     "s": 86
    },
    {
     "t": "Problema na conexão",
     "s": 128
    },
    {
     "t": "Juntando as partes - Exemplo 01",
     "s": 211
    },
    {
     "t": "Protocolo UDP x TCP",
     "s": 287
    },
    {
     "t": "Entendendo o DNS",
     "s": 477
    },
    {
     "t": "Protocolo HTTP",
     "s": 684
    },
    {
     "t": "Protocolo ICMP",
     "s": 163
    },
    {
     "t": "Protocolo ICMP na prática",
     "s": 226
    },
    {
     "t": "Entendendo o PING",
     "s": 176
    },
    {
     "t": "Entendendo o TTL",
     "s": 132
    },
    {
     "t": "Traceroute com ICMP",
     "s": 351
    },
    {
     "t": "Bytes na Rede",
     "s": 286
    },
    {
     "t": "Bytes na Rede - Protocolo IP",
     "s": 522
    },
    {
     "t": "Bytes na Rede - Protocolo TCP",
     "s": 380
    },
    {
     "t": "Bytes na Rede - Payload",
     "s": 360
    },
    {
     "t": "Arquivos utilizados em Aulas",
     "s": 0
    },
    {
     "t": "Livro - TCP/IP para Pentesters",
     "s": 0
    }
   ]
  },
  {
   "id": "m12",
   "fase": "f2",
   "nome": "Analisadores de Protocolos",
   "horas": 7,
   "planilha": "11",
   "aulas": [
    {
     "t": "Wireshark",
     "s": 569
    },
    {
     "t": "Wireshark na prática",
     "s": 627
    },
    {
     "t": "Análise de Tráfego - Exploit",
     "s": 631
    },
    {
     "t": "TCPDUMP",
     "s": 272
    },
    {
     "t": "TCPDUMP na prática",
     "s": 731
    },
    {
     "t": "Análise de Tráfego - Portscan",
     "s": 505
    },
    {
     "t": "Arquivos utilizados nas Aulas",
     "s": 0
    },
    {
     "t": "Prática com VLAB",
     "s": 0
    }
   ]
  },
  {
   "id": "m13",
   "fase": "f3",
   "nome": "Bash Scripting (Linux)",
   "horas": 8,
   "planilha": "12",
   "aulas": [
    {
     "t": "Introdução: Bash Scripting",
     "s": 672
    },
    {
     "t": "Trabalhando com Condições",
     "s": 477
    },
    {
     "t": "Trabalhando com Argumentos",
     "s": 286
    },
    {
     "t": "Trabalhando com Repetições",
     "s": 317
    },
    {
     "t": "Juntando tudo - Exercício de Fixação",
     "s": 591
    },
    {
     "t": "Criando um PortScan de Rede",
     "s": 823
    },
    {
     "t": "Parsing HTML",
     "s": 908
    },
    {
     "t": "Tarefa - Parsing HTML",
     "s": 0
    },
    {
     "t": "Praticando com VLAB",
     "s": 0
    }
   ]
  },
  {
   "id": "m14",
   "fase": "f3",
   "nome": "PowerShell para Pentesters",
   "horas": 7,
   "planilha": "13",
   "aulas": [
    {
     "t": "Introdução: Power Shell (Windows)",
     "s": 844
    },
    {
     "t": "Condições e Repetições",
     "s": 452
    },
    {
     "t": "Melhorando nosso script de Ping Sweep",
     "s": 425
    },
    {
     "t": "Criando um Port Scanner",
     "s": 958
    },
    {
     "t": "Trabalhando com WEB",
     "s": 632
    }
   ]
  },
  {
   "id": "m15",
   "fase": "f3",
   "nome": "Linguagem C para Pentesters",
   "horas": 10,
   "planilha": "14",
   "aulas": [
    {
     "t": "Introdução: Linguagem C",
     "s": 567
    },
    {
     "t": "Trabalhando com Variáveis",
     "s": 307
    },
    {
     "t": "Entrada de Dados",
     "s": 482
    },
    {
     "t": "Executando comandos",
     "s": 212
    },
    {
     "t": "Argumentos e Repetições",
     "s": 579
    },
    {
     "t": "Entendendo o processo de compilação",
     "s": 562
    },
    {
     "t": "Criando um DNS Resolver em C",
     "s": 872
    },
    {
     "t": "Trabalhando com sockets em C",
     "s": 576
    },
    {
     "t": "Criando um portscan em C",
     "s": 373
    },
    {
     "t": "DoS - Denial of Service em C",
     "s": 216
    }
   ]
  },
  {
   "id": "m16",
   "fase": "f3",
   "nome": "Python para Pentesters",
   "horas": 10,
   "planilha": "15",
   "aulas": [
    {
     "t": "Introdução: Python",
     "s": 901
    },
    {
     "t": "Trabalhando com Argumentos",
     "s": 194
    },
    {
     "t": "Condições e Repetições",
     "s": 302
    },
    {
     "t": "Trabalhando com sockets",
     "s": 304
    },
    {
     "t": "Criando um portscan em Python",
     "s": 264
    },
    {
     "t": "Banner Grabbing em Python",
     "s": 225
    },
    {
     "t": "Interagindo com Serviços",
     "s": 213
    },
    {
     "t": "Criando um DNS Resolver em Python",
     "s": 135
    },
    {
     "t": "Trabalhando com WEB",
     "s": 459
    },
    {
     "t": "Material Complementar",
     "s": 0
    }
   ]
  },
  {
   "id": "m17",
   "fase": "f3",
   "nome": "Python3 para Pentesters",
   "horas": 6,
   "planilha": "15.a",
   "aulas": [
    {
     "t": "Introdução: Python3",
     "s": 884
    },
    {
     "t": "Trabalhando com Argumentos",
     "s": 217
    },
    {
     "t": "Condições e Repetições",
     "s": 139
    },
    {
     "t": "Trabalhando com sockets",
     "s": 481
    },
    {
     "t": "Criando um portscan em Python3",
     "s": 107
    },
    {
     "t": "Banner Grabbing em Python3",
     "s": 100
    },
    {
     "t": "Interagindo com Serviços",
     "s": 289
    },
    {
     "t": "Criando um DNS Resolver em Python3",
     "s": 84
    },
    {
     "t": "Trabalhando com WEB",
     "s": 777
    }
   ]
  },
  {
   "id": "m18",
   "fase": "f4",
   "nome": "Swiss Army Knife",
   "horas": 4,
   "planilha": "16",
   "aulas": [
    {
     "t": "Port Forwarding",
     "s": 490
    },
    {
     "t": "Swiss Army Knife",
     "s": 116
    },
    {
     "t": "Netcat",
     "s": 198
    },
    {
     "t": "Interagindo com Serviços",
     "s": 242
    },
    {
     "t": "Chat e IP logger",
     "s": 454
    },
    {
     "t": "UDP e File Transfer",
     "s": 319
    },
    {
     "t": "Port Scanning",
     "s": 235
    },
    {
     "t": "Criando um Honeypot",
     "s": 708
    },
    {
     "t": "Bind Shell x Reverse Shell",
     "s": 80
    },
    {
     "t": "Exemplo: Bind Shell",
     "s": 195
    },
    {
     "t": "Exemplo: Reverse Shell",
     "s": 111
    },
    {
     "t": "Vencendo o Firewall - Cenário 01",
     "s": 330
    },
    {
     "t": "Vencendo o Firewall - Cenário 02",
     "s": 269
    },
    {
     "t": "Vencendo o Firewall - Cenário 03",
     "s": 147
    },
    {
     "t": "Vencendo o Firewall - Cenário 04",
     "s": 374
    },
    {
     "t": "NCAT X NETCAT",
     "s": 609
    },
    {
     "t": "SOCAT",
     "s": 354
    },
    {
     "t": "TELNET",
     "s": 222
    },
    {
     "t": "/DEV/TCP/",
     "s": 479
    },
    {
     "t": "CTF FINAL - ETAPA BASE",
     "s": 0
    },
    {
     "t": "Roteiro de estudos – offline",
     "s": 0
    }
   ]
  },
  {
   "id": "m19",
   "fase": "f5",
   "nome": "Information Gathering – Business",
   "horas": 5,
   "planilha": "17",
   "aulas": [
    {
     "t": "Information Gathering",
     "s": 1000
    },
    {
     "t": "Mapeando Colaboradores",
     "s": 305
    },
    {
     "t": "Coleta via vagas de emprego",
     "s": 238
    },
    {
     "t": "Coletando endereços de E-mail",
     "s": 253
    },
    {
     "t": "Vazamento de Dados (Leaks)",
     "s": 742
    },
    {
     "t": "Consultando Leaks na Dark Web",
     "s": 527
    },
    {
     "t": "Utilizando a Rede TOR no Kali",
     "s": 215
    },
    {
     "t": "Script para consulta de Leaks",
     "s": 214
    },
    {
     "t": "Coleta de dados no Pastebin",
     "s": 205
    },
    {
     "t": "Coleta de dados no Trello",
     "s": 275
    },
    {
     "t": "Buscando domínios similares",
     "s": 259
    },
    {
     "t": "Pesquisando cache de sites",
     "s": 518
    },
    {
     "t": "Introdução ao Google Hacking",
     "s": 315
    },
    {
     "t": "Google Hacking",
     "s": 623
    },
    {
     "t": "Google Hacking aplicado ao Pentest",
     "s": 267
    },
    {
     "t": "Google Dork / GHDB / Script",
     "s": 667
    },
    {
     "t": "Bing Hacking",
     "s": 263
    },
    {
     "t": "Non-Delivery Notification",
     "s": 123
    },
    {
     "t": "TheHarvester",
     "s": 324
    },
    {
     "t": "Coleta através de metadados",
     "s": 212
    },
    {
     "t": "Analisando Metadados",
     "s": 281
    },
    {
     "t": "Criando um script para análise de metadados",
     "s": 747
    },
    {
     "t": "Praticando com VLAB - Business",
     "s": 0
    }
   ]
  },
  {
   "id": "m20",
   "fase": "f5",
   "nome": "Information Gathering – INFRA",
   "horas": 7,
   "planilha": "18",
   "aulas": [
    {
     "t": "IANA",
     "s": 531
    },
    {
     "t": "Coletando informações com o Whois",
     "s": 701
    },
    {
     "t": "Estudando like a pro",
     "s": 682
    },
    {
     "t": "Criando um whois em python",
     "s": 898
    },
    {
     "t": "Protocolo RDAP",
     "s": 265
    },
    {
     "t": "Mapeando a Infra - Pesquisa por IP",
     "s": 373
    },
    {
     "t": "Mapeando a Infra - BGP",
     "s": 453
    },
    {
     "t": "Pesquisa no Shodan",
     "s": 624
    },
    {
     "t": "Utilizando a API do Shodan",
     "s": 380
    },
    {
     "t": "Pesquisa no Censys",
     "s": 471
    },
    {
     "t": "Pesquisa Domain Name System",
     "s": 421
    },
    {
     "t": "Entendendo a transferência de Zona",
     "s": 350
    },
    {
     "t": "Criando um script para Zone Transfer",
     "s": 450
    },
    {
     "t": "Script para Pesquisa Direta (DNS)",
     "s": 503
    },
    {
     "t": "Script para Pesquisa Reversa (DNS)",
     "s": 344
    },
    {
     "t": "Analisando SPF",
     "s": 784
    },
    {
     "t": "Entendendo o Subdomain Takeover",
     "s": 485
    },
    {
     "t": "Criando um script para subdomain takeover",
     "s": 480
    },
    {
     "t": "Tomando controle de subdomínios",
     "s": 320
    },
    {
     "t": "Outras Ferramentas para DNS",
     "s": 362
    },
    {
     "t": "Serviços para pesquisa passiva",
     "s": 272
    },
    {
     "t": "Coleta através de certificados digitais",
     "s": 313
    },
    {
     "t": "Praticando com VLAB - Infra",
     "s": 0
    }
   ]
  },
  {
   "id": "m21",
   "fase": "f5",
   "nome": "Information Gathering – WEB",
   "horas": 7,
   "planilha": "19",
   "aulas": [
    {
     "t": "Introdução - Web Recon",
     "s": 518
    },
    {
     "t": "Robots e Sitemap",
     "s": 311
    },
    {
     "t": "Listagem de Diretórios",
     "s": 221
    },
    {
     "t": "Mirror Website",
     "s": 357
    },
    {
     "t": "Análise de erros, códigos e extensões",
     "s": 370
    },
    {
     "t": "Pesquisa via requisições HTTP",
     "s": 308
    },
    {
     "t": "Brute force - Arquivos e Diretórios",
     "s": 480
    },
    {
     "t": "Estudando a lógica do programa",
     "s": 256
    },
    {
     "t": "Conhecendo o Curl",
     "s": 686
    },
    {
     "t": "Construindo um script para web recon",
     "s": 665
    },
    {
     "t": "WhatWeb",
     "s": 136
    },
    {
     "t": "Wappalyzer",
     "s": 113
    },
    {
     "t": "Script para identificar páginas na internet",
     "s": 448
    },
    {
     "t": "Praticando com VLAB - Web",
     "s": 0
    }
   ]
  },
  {
   "id": "m22",
   "fase": "f6",
   "nome": "Scanning",
   "horas": 9,
   "planilha": "20",
   "aulas": [
    {
     "t": "Introdução - Scanning",
     "s": 100
    },
    {
     "t": "Tracking the route - Aula teórica",
     "s": 415
    },
    {
     "t": "Tracking the route - Aula prática",
     "s": 1326
    },
    {
     "t": "Overview sobre Firewall",
     "s": 1006
    },
    {
     "t": "Descobrindo hosts ativos: Ping Sweep",
     "s": 464
    },
    {
     "t": "Estudo técnico: Ping Sweep",
     "s": 479
    },
    {
     "t": "Descobrindo hosts ativos: Pentest Interno",
     "s": 404
    },
    {
     "t": "Descobrindo hosts ativos: Nmap",
     "s": 420
    },
    {
     "t": "Introdução ao Port Scanning",
     "s": 154
    },
    {
     "t": "Estudo técnico: Port Scanning",
     "s": 793
    },
    {
     "t": "Diferenças entre os tipos de scan",
     "s": 538
    },
    {
     "t": "Analisando o consumo de um scan",
     "s": 438
    },
    {
     "t": "Network Mapper",
     "s": 419
    },
    {
     "t": "Metodologia Scanning",
     "s": 367
    },
    {
     "t": "TCP Host Scan",
     "s": 244
    },
    {
     "t": "UDP Host Scan",
     "s": 482
    },
    {
     "t": "Network Sweeping",
     "s": 659
    },
    {
     "t": "Identificando serviços",
     "s": 286
    },
    {
     "t": "Estudo técnico: Enganando o Atacante",
     "s": 827
    },
    {
     "t": "OS Fingerprinting",
     "s": 747
    }
   ]
  },
  {
   "id": "m23",
   "fase": "f6",
   "nome": "Burlando Mecanismos de Defesa",
   "horas": 5,
   "planilha": "21",
   "aulas": [
    {
     "t": "Bypass Firewall",
     "s": 557
    },
    {
     "t": "IDS - Sistema de Detecção de Intrusos",
     "s": 473
    },
    {
     "t": "Entendendo e criando regras de IDS",
     "s": 873
    },
    {
     "t": "Estudo técnico: Bypass de regras de IDS",
     "s": 911
    },
    {
     "t": "IPS / Bloqueio de Port Scanning",
     "s": 640
    },
    {
     "t": "Bypass IDS/IPS/FW",
     "s": 297
    },
    {
     "t": "Evadindo mecanismos de defesa",
     "s": 845
    },
    {
     "t": "Kali com Snort v3",
     "s": 0
    }
   ]
  },
  {
   "id": "m24",
   "fase": "f6",
   "nome": "Trabalhando com Scapy",
   "horas": 5,
   "planilha": "22",
   "aulas": [
    {
     "t": "Introdução ao Scapy",
     "s": 276
    },
    {
     "t": "Manipulando pacotes de rede",
     "s": 831
    },
    {
     "t": "Criando pacotes ICMP e payloads",
     "s": 432
    },
    {
     "t": "Criando um portscan com Scapy",
     "s": 615
    },
    {
     "t": "Ping Scan com Scapy",
     "s": 452
    }
   ]
  },
  {
   "id": "m25",
   "fase": "f7",
   "nome": "Enumeração (Enumeration)",
   "horas": 10,
   "planilha": "23",
   "aulas": [
    {
     "t": "Enumeração: Introdução",
     "s": 388
    },
    {
     "t": "Enumerando HTTP",
     "s": 471
    },
    {
     "t": "Enumerando HTTPs",
     "s": 463
    },
    {
     "t": "Identificando Web Application Firewalls",
     "s": 86
    },
    {
     "t": "Enumerando FTP",
     "s": 521
    },
    {
     "t": "Interagindo com FTP (Python)",
     "s": 402
    },
    {
     "t": "Introdução: NetBIOS/SMB",
     "s": 293
    },
    {
     "t": "Enumerando NetBIOS/SMB no Windows",
     "s": 753
    },
    {
     "t": "Trick: Brute Force via prompt do Windows",
     "s": 517
    },
    {
     "t": "Enumerando NetBIOS/SMB via Linux",
     "s": 421
    },
    {
     "t": "Enumerando com RPC",
     "s": 232
    },
    {
     "t": "Automatizando a enumeração NetBIOS/SMB",
     "s": 403
    },
    {
     "t": "Scripts para enumeração NetBIOS/SMB",
     "s": 264
    },
    {
     "t": "Enumerando POP3",
     "s": 372
    },
    {
     "t": "Enumerando SMTP",
     "s": 341
    },
    {
     "t": "Criando um script para enumerar SMTP",
     "s": 580
    },
    {
     "t": "Criando um script para brute force SMTP",
     "s": 537
    },
    {
     "t": "Enumerando dispositivos de rede",
     "s": 442
    },
    {
     "t": "Protocolos Seguros X Inseguros",
     "s": 261
    },
    {
     "t": "Enumerando SSH",
     "s": 520
    },
    {
     "t": "Autenticação com chave pública",
     "s": 753
    },
    {
     "t": "Enumerando Network File System",
     "s": 430
    },
    {
     "t": "Enumerando SNMP",
     "s": 1010
    },
    {
     "t": "Alterando informações via SNMP",
     "s": 401
    },
    {
     "t": "Enumerando MySQL",
     "s": 292
    }
   ]
  },
  {
   "id": "m26",
   "fase": "f7",
   "nome": "Análise de Vulnerabilidades",
   "horas": 6,
   "planilha": "24",
   "aulas": [
    {
     "t": "Análise de Vulnerabilidade",
     "s": 116
    },
    {
     "t": "Etapa - Análise de Vulnerabilidade",
     "s": 665
    },
    {
     "t": "Pesquisa manual por vulnerabilidades",
     "s": 701
    },
    {
     "t": "Scanners de Vulnerabilidades",
     "s": 451
    },
    {
     "t": "Vantagens e Desvantagens",
     "s": 513
    },
    {
     "t": "Exemplos de uso",
     "s": 468
    },
    {
     "t": "Trabalhando com o Nessus",
     "s": 526
    },
    {
     "t": "Análise de um scan básico",
     "s": 485
    },
    {
     "t": "Análise em aplicações web",
     "s": 323
    },
    {
     "t": "Realizando um Patch Assessment",
     "s": 352
    },
    {
     "t": "Realizando testes de força bruta",
     "s": 397
    },
    {
     "t": "Scan avançado (Like a pro)",
     "s": 501
    },
    {
     "t": "Compliance PCI-DSS",
     "s": 699
    },
    {
     "t": "Exemplo: Compliance PCI-DSS",
     "s": 241
    },
    {
     "t": "Falsos Negativos",
     "s": 288
    },
    {
     "t": "Revisão e dicas",
     "s": 602
    },
    {
     "t": "NMAP NSE",
     "s": 780
    },
    {
     "t": "Shadow Brokers",
     "s": 368
    }
   ]
  },
  {
   "id": "m27",
   "fase": "f7",
   "nome": "Metasploit Framework",
   "horas": 10,
   "planilha": "25",
   "aulas": [
    {
     "t": "Metasploit Framework",
     "s": 493
    },
    {
     "t": "Módulos Auxiliares",
     "s": 502
    },
    {
     "t": "Trabalhando com a base de dados",
     "s": 399
    },
    {
     "t": "Ataques de força bruta",
     "s": 393
    },
    {
     "t": "Levantamento de Informações",
     "s": 373
    },
    {
     "t": "Identificando Vulnerabilidades",
     "s": 530
    },
    {
     "t": "Explorando vulnerabilidade no Linux",
     "s": 353
    },
    {
     "t": "Explorando vulnerabilidade no Windows",
     "s": 640
    },
    {
     "t": "Tipos de Payloads",
     "s": 664
    },
    {
     "t": "Diferenças entre payloads",
     "s": 989
    },
    {
     "t": "Mindset: Invadindo um firewall",
     "s": 1410
    },
    {
     "t": "Payloads Executáveis",
     "s": 1078
    },
    {
     "t": "Analisando exploits",
     "s": 814
    }
   ]
  },
  {
   "id": "m28",
   "fase": "f8",
   "nome": "Hashes e Senhas – Linux",
   "horas": 4,
   "planilha": "26",
   "aulas": [
    {
     "t": "Entendendo os Hashes",
     "s": 626
    },
    {
     "t": "Trabalhando com Hashes",
     "s": 522
    },
    {
     "t": "One Way x Two Way",
     "s": 258
    },
    {
     "t": "Hashes com Python",
     "s": 153
    },
    {
     "t": "Base64 com Python",
     "s": 117
    },
    {
     "t": "Identificando Hashes",
     "s": 148
    },
    {
     "t": "Estudo técnico: Atacando Hashes",
     "s": 534
    },
    {
     "t": "Ataques a hashes: Ferramentas",
     "s": 396
    },
    {
     "t": "Importância das Senhas",
     "s": 549
    },
    {
     "t": "Senhas em sistemas Linux",
     "s": 928
    },
    {
     "t": "Descobrindo Senhas no Linux",
     "s": 290
    },
    {
     "t": "Quebra de senhas com Loncrack",
     "s": 310
    },
    {
     "t": "Tarefa: Quebra de Senhas",
     "s": 188
    }
   ]
  },
  {
   "id": "m29",
   "fase": "f8",
   "nome": "Hashes e Senhas – Windows",
   "horas": 5,
   "planilha": "27",
   "aulas": [
    {
     "t": "Introdução: Hashes em Windows",
     "s": 587
    },
    {
     "t": "Obtendo hashes: Sistemas Antigos",
     "s": 497
    },
    {
     "t": "Obtendo hashes: Sistemas Modernos",
     "s": 730
    },
    {
     "t": "Obtendo hashes: Servidores AD",
     "s": 515
    },
    {
     "t": "Descobrindo hashes",
     "s": 278
    },
    {
     "t": "Obtendo hashes e senhas em cache",
     "s": 535
    },
    {
     "t": "Validando as credenciais obtidas",
     "s": 332
    },
    {
     "t": "Obtendo hashes remotamente",
     "s": 146
    },
    {
     "t": "Obtendo shell no host",
     "s": 424
    },
    {
     "t": "Pass the Hash",
     "s": 180
    },
    {
     "t": "Swiss Army Knife para Pentest",
     "s": 298
    },
    {
     "t": "Ataque: NBT-NS / LLMNR",
     "s": 706
    }
   ]
  },
  {
   "id": "m30",
   "fase": "f8",
   "nome": "Pentest interno: do zero a Domain Admin",
   "horas": 14,
   "planilha": "28",
   "aulas": [
    {
     "t": "Pentest em ambientes modernos",
     "s": 232
    },
    {
     "t": "Identificando o escopo na rede",
     "s": 737
    },
    {
     "t": "Capturando hashes na rede",
     "s": 516
    },
    {
     "t": "Validando as credenciais",
     "s": 917
    },
    {
     "t": "Enumerando as contas do AD",
     "s": 539
    },
    {
     "t": "Conseguindo Domain Admin",
     "s": 718
    },
    {
     "t": "Obtendo acesso ao servidor",
     "s": 402
    },
    {
     "t": "Conclusão: Acesso completo",
     "s": 441
    }
   ]
  },
  {
   "id": "m31",
   "fase": "f9",
   "nome": "Brute Force: ataques em senhas",
   "horas": 5,
   "planilha": "29",
   "aulas": [
    {
     "t": "Ataques de Força Bruta",
     "s": 403
    },
    {
     "t": "Wordlists",
     "s": 293
    },
    {
     "t": "Gerando mutação em wordlist",
     "s": 545
    },
    {
     "t": "Gerando wordlists personalizadas",
     "s": 498
    },
    {
     "t": "Key Space Brute Force",
     "s": 366
    },
    {
     "t": "Brute force com Hydra",
     "s": 245
    },
    {
     "t": "Reverse Brute force",
     "s": 158
    },
    {
     "t": "Low Hanging Fruit",
     "s": 319
    },
    {
     "t": "Dicas Extras",
     "s": 228
    },
    {
     "t": "Construindo sua própria ferramenta",
     "s": 854
    },
    {
     "t": "Criando um cliente ssh em Python",
     "s": 1077
    },
    {
     "t": "Criando um script para brute force em ssh",
     "s": 571
    },
    {
     "t": "Construindo um script em bash",
     "s": 234
    }
   ]
  },
  {
   "id": "m32",
   "fase": "f9",
   "nome": "Dev Exploitation: Assembly para Pentesters – Windows",
   "horas": 8,
   "planilha": "30",
   "aulas": [
    {
     "t": "Introdução",
     "s": 121
    },
    {
     "t": "Arquitetura de Computadores",
     "s": 712
    },
    {
     "t": "Conceitos e Programas Essenciais",
     "s": 744
    },
    {
     "t": "Assembly para pentesters",
     "s": 483
    },
    {
     "t": "Praticando com Assembly",
     "s": 1502
    },
    {
     "t": "Programando em Assembly no Windows",
     "s": 762
    },
    {
     "t": "Executando comandos SO em Assembly",
     "s": 1366
    },
    {
     "t": "API do Windows em Assembly",
     "s": 619
    },
    {
     "t": "ShellExecute em Assembly no Windows",
     "s": 561
    },
    {
     "t": "Criando um Download Exec em Assembly",
     "s": 495
    },
    {
     "t": "Monitorando APIs do Windows",
     "s": 159
    },
    {
     "t": "DESEC TOOLS",
     "s": 0
    }
   ]
  },
  {
   "id": "m33",
   "fase": "f9",
   "nome": "Dev Exploitation: Assembly para Pentesters – Linux",
   "horas": 7,
   "planilha": "31",
   "aulas": [
    {
     "t": "Assembly no Linux",
     "s": 539
    },
    {
     "t": "Programando Assembly no Linux x86",
     "s": 892
    },
    {
     "t": "Debugando código criado em Assembly x86",
     "s": 417
    },
    {
     "t": "Debugando com GDB TUI",
     "s": 184
    },
    {
     "t": "Debugger gráfico no Linux",
     "s": 135
    },
    {
     "t": "Programando Assembly no Linux x64",
     "s": 384
    },
    {
     "t": "Debugando código criado em Assembly x64",
     "s": 260
    },
    {
     "t": "Monitorando Syscalls",
     "s": 442
    }
   ]
  },
  {
   "id": "m34",
   "fase": "f9",
   "nome": "Buffer Overflow para Pentesters: Windows 10",
   "horas": 10,
   "planilha": "32",
   "aulas": [
    {
     "t": "Introdução",
     "s": 118
    },
    {
     "t": "Buffer Overflow",
     "s": 532
    },
    {
     "t": "Analisando um Buffer overflow",
     "s": 1057
    },
    {
     "t": "Overview sobre Code Review",
     "s": 814
    },
    {
     "t": "Desenvolvimento de exploits no Windows",
     "s": 636
    },
    {
     "t": "Fuzzing com Python",
     "s": 574
    },
    {
     "t": "Identificando a vulnerabilidade",
     "s": 178
    },
    {
     "t": "Encontrando o offset manualmente",
     "s": 482
    },
    {
     "t": "Encontrando o offset através de padrões",
     "s": 187
    },
    {
     "t": "Encontrando o espaço para o shellcode",
     "s": 214
    },
    {
     "t": "Criando uma lista de caracteres em Python",
     "s": 526
    },
    {
     "t": "Verificando BadChars",
     "s": 338
    },
    {
     "t": "Identificando um bom endereço de retorno",
     "s": 611
    },
    {
     "t": "Testando o fluxo de execução",
     "s": 339
    },
    {
     "t": "Gerando e inserindo nosso shellcode",
     "s": 255
    },
    {
     "t": "Criando o nosso exploit",
     "s": 157
    },
    {
     "t": "DESEC TOOLS",
     "s": 0
    }
   ]
  },
  {
   "id": "m35",
   "fase": "f10",
   "nome": "Desenvolvimento de Exploits: Windows 10",
   "horas": 9,
   "planilha": "33",
   "aulas": [
    {
     "t": "Cenário Realístico Windows 10",
     "s": 255
    },
    {
     "t": "Estudando o software",
     "s": 595
    },
    {
     "t": "Identificando a vulnerabilidade",
     "s": 571
    },
    {
     "t": "Criando um script para interagir com o software",
     "s": 405
    },
    {
     "t": "Melhorando o script e validando o crash",
     "s": 165
    },
    {
     "t": "Encontrando o offset correto",
     "s": 351
    },
    {
     "t": "Identificando BadChars",
     "s": 496
    },
    {
     "t": "Identificando espaço para o nosso shellcode",
     "s": 216
    },
    {
     "t": "Identificando um bom endereço de retorno",
     "s": 392
    },
    {
     "t": "Gerando e inserindo o shellcode",
     "s": 391
    },
    {
     "t": "Criando o nosso exploit final",
     "s": 226
    }
   ]
  },
  {
   "id": "m36",
   "fase": "f10",
   "nome": "Mecanismos de proteção: DEP e ASLR",
   "horas": 6,
   "planilha": "34",
   "aulas": [
    {
     "t": "Mecanismos de proteção: DEP e ASLR",
     "s": 929
    },
    {
     "t": "Estudo prático: DEP",
     "s": 968
    },
    {
     "t": "Estudo prático: ASLR",
     "s": 628
    }
   ]
  },
  {
   "id": "m37",
   "fase": "f10",
   "nome": "Buffer Overflow – Linux",
   "horas": 7,
   "planilha": "35",
   "aulas": [
    {
     "t": "Debugando o programa",
     "s": 634
    },
    {
     "t": "Tomando controle do programa",
     "s": 719
    },
    {
     "t": "Truques no Debugger",
     "s": 385
    },
    {
     "t": "Analisando o código",
     "s": 116
    },
    {
     "t": "Exploração de binário Linux",
     "s": 592
    },
    {
     "t": "Desec Tools",
     "s": 0
    }
   ]
  },
  {
   "id": "m38",
   "fase": "f10",
   "nome": "Trabalhando com Exploits Públicos",
   "horas": 5,
   "planilha": "36",
   "aulas": [
    {
     "t": "Trabalhando com Exploits",
     "s": 390
    },
    {
     "t": "Cuidados com exploits",
     "s": 333
    },
    {
     "t": "Bases de exploits online",
     "s": 462
    },
    {
     "t": "Searchsploit",
     "s": 222
    },
    {
     "t": "Corrigindo exploits públicos",
     "s": 1053
    },
    {
     "t": "Dicas de Livros",
     "s": 133
    }
   ]
  },
  {
   "id": "m39",
   "fase": "f11",
   "nome": "Pentest Web: Web Hacking",
   "horas": 31,
   "planilha": "37",
   "aulas": [
    {
     "t": "Preparando o Ambiente",
     "s": 718
    },
    {
     "t": "Conceitos essenciais: HTML/PHP/JS",
     "s": 538
    },
    {
     "t": "Formulários e Inputs",
     "s": 706
    },
    {
     "t": "Métodos: GET x POST",
     "s": 309
    },
    {
     "t": "Linguagem SQL",
     "s": 783
    },
    {
     "t": "MySQL like a Pro",
     "s": 767
    },
    {
     "t": "Entendendo o SQL Injection",
     "s": 866
    },
    {
     "t": "Laboratório Desec Web",
     "s": 65
    },
    {
     "t": "Identificando Arquivos e Diretórios",
     "s": 410
    },
    {
     "t": "Identificando Métodos Aceitos",
     "s": 412
    },
    {
     "t": "Explorando o Método PUT e Webdav",
     "s": 740
    },
    {
     "t": "Burlando autenticação via métodos",
     "s": 215
    },
    {
     "t": "Analisando o código fonte da página",
     "s": 319
    },
    {
     "t": "Identificando a superfície de ataque",
     "s": 265
    },
    {
     "t": "Open Redirect",
     "s": 314
    },
    {
     "t": "PoC: Criando páginas falsas",
     "s": 356
    },
    {
     "t": "Open Redirect: Parâmetro Codificado",
     "s": 294
    },
    {
     "t": "Bypass Authentication: SQL Injection",
     "s": 360
    },
    {
     "t": "FPD | Path Traversal | Directory Traversal",
     "s": 441
    },
    {
     "t": "LFI – Local File Inclusion",
     "s": 487
    },
    {
     "t": "De LFI a RCE - Infecção de Logs",
     "s": 389
    },
    {
     "t": "RFI – Remote File Inclusion",
     "s": 329
    },
    {
     "t": "HTML Injection",
     "s": 285
    },
    {
     "t": "XSS – Cross Site Scripting - Refletido",
     "s": 313
    },
    {
     "t": "Self-XSS",
     "s": 149
    },
    {
     "t": "Stored XSS: Sequestro de Sessão",
     "s": 559
    },
    {
     "t": "Automatizando os testes: XSS",
     "s": 364
    },
    {
     "t": "URL Encode",
     "s": 402
    },
    {
     "t": "SQL Injection Error Based",
     "s": 608
    },
    {
     "t": "SQLi – Information Schema",
     "s": 455
    },
    {
     "t": "Do SQLi até o RCE",
     "s": 416
    },
    {
     "t": "Explorando SQLi manualmente",
     "s": 676
    },
    {
     "t": "Bypass addslashes",
     "s": 793
    },
    {
     "t": "SQL Injection em PostgreSQL",
     "s": 647
    },
    {
     "t": "Blind SQL Injection",
     "s": 465
    },
    {
     "t": "Blind POST SQL Injection",
     "s": 673
    },
    {
     "t": "Blind POST SQLi Avançado",
     "s": 694
    },
    {
     "t": "Blind SQL Injection – adv_parte II",
     "s": 613
    },
    {
     "t": "Bypass Client Side",
     "s": 191
    },
    {
     "t": "Time Based SQL Injection",
     "s": 489
    },
    {
     "t": "Automatizando os testes: SQLi",
     "s": 737
    },
    {
     "t": "Command Injection",
     "s": 524
    },
    {
     "t": "Automatizando os testes: CMDi",
     "s": 211
    },
    {
     "t": "Enumerando campos com Intruder",
     "s": 395
    },
    {
     "t": "Fuzzing de Vulnerabilidades com Burp",
     "s": 783
    },
    {
     "t": "Fuzzing de vuln com Burp II",
     "s": 213
    },
    {
     "t": "Personalizando regras no Intruder",
     "s": 407
    },
    {
     "t": "Realizando ataques com Intruder",
     "s": 573
    },
    {
     "t": "Realizando ataques de força bruta",
     "s": 220
    },
    {
     "t": "Problemas de autorização",
     "s": 242
    },
    {
     "t": "Exemplo prático: Autorização",
     "s": 349
    },
    {
     "t": "Exemplo: Cookies e Sessões",
     "s": 787
    },
    {
     "t": "File Disclosure",
     "s": 538
    },
    {
     "t": "Explorando inputs de Uploads",
     "s": 340
    },
    {
     "t": "Bypass Upload: Extensões",
     "s": 262
    },
    {
     "t": "Bypass Upload: .htaccess",
     "s": 314
    },
    {
     "t": "Bypass Upload: Tipo de Conteúdo",
     "s": 588
    },
    {
     "t": "Bypass Upload: Imagens",
     "s": 846
    },
    {
     "t": "PHP Wrappers",
     "s": 442
    },
    {
     "t": "Testando e explorando: Joomla",
     "s": 544
    },
    {
     "t": "Explorando o PHPMailer",
     "s": 694
    },
    {
     "t": "Construindo o Mindset Hacking",
     "s": 710
    },
    {
     "t": "Testando e explorando: Wordpress",
     "s": 1108
    },
    {
     "t": "Obtendo RCE via Wordpress",
     "s": 305
    },
    {
     "t": "OWASP: Mantendo-se atualizado",
     "s": 517
    },
    {
     "t": "Livros e Labs",
     "s": 221
    },
    {
     "t": "Arquivos",
     "s": 0
    }
   ]
  },
  {
   "id": "m40",
   "fase": "f12",
   "nome": "Pós Exploração",
   "horas": 8,
   "planilha": "38",
   "aulas": [
    {
     "t": "Pós Exploração: Introdução",
     "s": 446
    },
    {
     "t": "Diferenças entre shells",
     "s": 282
    },
    {
     "t": "Transferências de arquivos: Web",
     "s": 498
    },
    {
     "t": "Transferências de arquivos: FTP",
     "s": 449
    },
    {
     "t": "Transferências de arquivos: HEX",
     "s": 272
    },
    {
     "t": "Transferências de arquivos: File Type",
     "s": 509
    },
    {
     "t": "Tunelamento: Linux",
     "s": 499
    },
    {
     "t": "Escalando acesso SSH sem senha",
     "s": 396
    },
    {
     "t": "Tunelamento: SSH",
     "s": 144
    },
    {
     "t": "Tunelamento: Windows",
     "s": 285
    },
    {
     "t": "Enumeração Host: Windows",
     "s": 651
    },
    {
     "t": "Enumeração automatizada: Windows",
     "s": 498
    },
    {
     "t": "Privilégios e Mecanismos de Integridade",
     "s": 393
    },
    {
     "t": "Estudo Técnico: Bypass UAC I",
     "s": 524
    },
    {
     "t": "Estudo Técnico: Bypass UAC II",
     "s": 862
    },
    {
     "t": "Windows PrivEsc: Certificate Dialog",
     "s": 400
    },
    {
     "t": "Windows PrivEsc: Serviços I",
     "s": 773
    },
    {
     "t": "Windows PrivEsc: Serviços II",
     "s": 404
    },
    {
     "t": "Enumeração Host: Linux",
     "s": 510
    },
    {
     "t": "Enumeração automatizada: Linux",
     "s": 328
    },
    {
     "t": "Linux PrivEsc: Sudo",
     "s": 211
    },
    {
     "t": "Linux PrivEsc: Permissões e Cron",
     "s": 301
    },
    {
     "t": "Linux PrivEsc: Kernel",
     "s": 599
    },
    {
     "t": "Pivoting: Da internet para a rede interna",
     "s": 664
    }
   ]
  },
  {
   "id": "m41",
   "fase": "f12",
   "nome": "Engenharia Social",
   "horas": 3,
   "planilha": "39",
   "aulas": [
    {
     "t": "Introdução: Engenharia Social",
     "s": 580
    },
    {
     "t": "Planejando um Ataque",
     "s": 802
    },
    {
     "t": "Referências: Ataques Presenciais",
     "s": 408
    },
    {
     "t": "Phishing as a Service",
     "s": 240
    },
    {
     "t": "Realizando Campanhas de Phishing",
     "s": 764
    },
    {
     "t": "Phishing: Trabalhando com Templates",
     "s": 756
    },
    {
     "t": "Criando um código indetectável",
     "s": 724
    },
    {
     "t": "Shell com PDF forjado",
     "s": 366
    },
    {
     "t": "Conceito de Cavalo de Troia",
     "s": 404
    }
   ]
  },
  {
   "id": "m42",
   "fase": "f12",
   "nome": "O Profissional: Conduzindo o Pentest",
   "horas": 4,
   "planilha": "40",
   "aulas": [
    {
     "t": "Conduzindo um Pentest",
     "s": 245
    },
    {
     "t": "Preparando-se para a execução",
     "s": 568
    },
    {
     "t": "Iniciando a Execução",
     "s": 441
    },
    {
     "t": "Executando e documentando",
     "s": 446
    },
    {
     "t": "Atingindo o objetivo final do Pentest",
     "s": 741
    },
    {
     "t": "Atingindo o objetivo final: Pivoting",
     "s": 823
    },
    {
     "t": "Atingindo o objetivo: Acesso Completo",
     "s": 403
    },
    {
     "t": "Limpando os Rastros",
     "s": 107
    },
    {
     "t": "Classificando riscos e vulnerabilidades",
     "s": 466
    },
    {
     "t": "Escrevendo um Relatório Profissional",
     "s": 798
    },
    {
     "t": "Modelo de Relatório Profissional",
     "s": 0
    },
    {
     "t": "O maior desafio de um pentester",
     "s": 274
    },
    {
     "t": "E se não existir vulnerabilidades?",
     "s": 219
    },
    {
     "t": "Como saber a hora de parar?",
     "s": 259
    },
    {
     "t": "Quando a limitação é técnica",
     "s": 114
    },
    {
     "t": "Nem sempre limitação é técnica",
     "s": 623
    },
    {
     "t": "Aprenda a trabalhar sob pressão",
     "s": 267
    },
    {
     "t": "Ataque monitorado",
     "s": 272
    }
   ]
  },
  {
   "id": "m43",
   "fase": "f12",
   "nome": "Conclusão",
   "horas": 0.5,
   "planilha": "41",
   "aulas": [
    {
     "t": "Considerações Finais",
     "s": 225
    },
    {
     "t": "Próximos passos",
     "s": 371
    },
    {
     "t": "Queremos ouvir você!",
     "s": 0
    }
   ]
  },
  {
   "id": "m44",
   "fase": "f12",
   "nome": "Por dentro da nossa área de serviços",
   "horas": 1,
   "planilha": "42",
   "aulas": [
    {
     "t": "Como funciona a nossa consultoria",
     "s": 693
    },
    {
     "t": "Método M.A.M",
     "s": 375
    },
    {
     "t": "Checklist para execução de Pentest",
     "s": 0
    }
   ]
  },
  {
   "id": "m45",
   "fase": "f12",
   "nome": "Bônus: Introdução a WiFi Hacking",
   "horas": 3,
   "planilha": "43",
   "aulas": [
    {
     "t": "Equipamento",
     "s": 274
    },
    {
     "t": "Modos: Managed x Monitor",
     "s": 321
    },
    {
     "t": "Identificando redes ocultas",
     "s": 471
    },
    {
     "t": "Burlando controles por mac",
     "s": 389
    },
    {
     "t": "Atacando o protocolo WPA2",
     "s": 621
    },
    {
     "t": "Decriptando o tráfego capturado",
     "s": 133
    }
   ]
  }
 ],
 "conquistas": [
  {
   "nome": "Skill: Pentest Fundamentals",
   "quando": "Semana 01",
   "modulos": [
    "m01",
    "m02",
    "m03",
    "m04",
    "m05",
    "m06",
    "m07",
    "m08",
    "m09",
    "m10"
   ]
  },
  {
   "nome": "Network Analyst",
   "quando": "Semana 02",
   "modulos": [
    "m11",
    "m12"
   ]
  },
  {
   "nome": "Skill: Scripting and Programming",
   "quando": "Semana 03",
   "modulos": [
    "m13",
    "m14",
    "m15",
    "m16",
    "m17"
   ]
  },
  {
   "nome": "Skill: CTF Player",
   "quando": "Semana 04",
   "modulos": [
    "m18"
   ]
  },
  {
   "nome": "Skill: Open Source Intelligence",
   "quando": "Semana 05",
   "modulos": [
    "m19",
    "m20",
    "m21"
   ]
  },
  {
   "nome": "Vulnerability Analyst",
   "quando": "Semanas 06 e 07",
   "modulos": [
    "m22",
    "m23",
    "m24",
    "m25",
    "m26",
    "m27"
   ]
  },
  {
   "nome": "Skill: Password Cracker",
   "quando": "Semana 08",
   "modulos": [
    "m28",
    "m29"
   ]
  },
  {
   "nome": "Skill: Internal Assessment",
   "quando": "Semana 08",
   "modulos": [
    "m30"
   ]
  },
  {
   "nome": "Vulnerability Research",
   "quando": "Semanas 09 e 10",
   "modulos": [
    "m31",
    "m32",
    "m33",
    "m34",
    "m35",
    "m36",
    "m37",
    "m38"
   ]
  },
  {
   "nome": "Skill: Web Hacking",
   "quando": "Semana 11",
   "modulos": [
    "m39"
   ]
  },
  {
   "nome": "Skill: Post Exploitation",
   "quando": "Semana 12",
   "modulos": [
    "m40"
   ]
  },
  {
   "nome": "Social Engineer",
   "quando": "Semana 12",
   "modulos": [
    "m41"
   ]
  },
  {
   "nome": "Pentester Professional",
   "quando": "Semana 12, ao fim de tudo",
   "modulos": [
    "m01",
    "m02",
    "m03",
    "m04",
    "m05",
    "m06",
    "m07",
    "m08",
    "m09",
    "m10",
    "m11",
    "m12",
    "m13",
    "m14",
    "m15",
    "m16",
    "m17",
    "m18",
    "m19",
    "m20",
    "m21",
    "m22",
    "m23",
    "m24",
    "m25",
    "m26",
    "m27",
    "m28",
    "m29",
    "m30",
    "m31",
    "m32",
    "m33",
    "m34",
    "m35",
    "m36",
    "m37",
    "m38",
    "m39",
    "m40",
    "m41",
    "m42",
    "m43",
    "m44",
    "m45"
   ]
  }
 ],
 "cenarios": [
  {
   "id": "enxuto",
   "nome": "Enxuto",
   "horas": 220,
   "nota": "Assiste tudo e faz só os labs principais. Já tem base de Linux e redes."
  },
  {
   "id": "realista",
   "nome": "Realista",
   "horas": 301,
   "nota": "Todas as aulas, a maioria dos labs, anotações no Obsidian e revisões."
  },
  {
   "id": "profundo",
   "nome": "Profundo",
   "horas": 400,
   "nota": "Todos os labs, refaz os difíceis, escreve relatórios de treino."
  }
 ],
 "requisitos": [
  {
   "id": "conh",
   "nome": "Conhecimentos prévios",
   "itens": [
    {
     "id": "c1",
     "texto": "Usar o computador com segurança: arquivos, pastas, instalar programas"
    },
    {
     "id": "c2",
     "texto": "Ler documentação em inglês com tradutor ao lado"
    },
    {
     "id": "c3",
     "texto": "Noção de rede doméstica: IP, roteador, DNS (o curso ensina o resto)"
    },
    {
     "id": "c4",
     "texto": "Lógica de programação básica ajuda nos módulos de Bash, C e Python, mas não é exigida"
    },
    {
     "id": "c5",
     "texto": "Entender os limites legais: só testar alvos autorizados (módulo Avisos Legais)"
    }
   ]
  },
  {
   "id": "host",
   "nome": "Computador (host)",
   "itens": [
    {
     "id": "h1",
     "texto": "Virtualização ativada na BIOS/UEFI"
    },
    {
     "id": "h2",
     "texto": "Espaço livre conferido"
    }
   ]
  },
  {
   "id": "vm",
   "nome": "Máquinas virtuais",
   "itens": [
    {
     "id": "v1",
     "rotulo": "Hipervisor",
     "texto": "VirtualBox 7 ou VMware Workstation Pro (gratuito para uso pessoal)"
    },
    {
     "id": "v2",
     "rotulo": "Kali Linux",
     "texto": "máquina de ataque com 4 GB de RAM, 2 vCPU e disco de 60 GB"
    },
    {
     "id": "v3",
     "rotulo": "Windows 10",
     "texto": "para Prompt, PowerShell, Assembly e BOF Windows: 4 GB de RAM, disco de 50 GB. Use a ISO ou VM que o curso indicar"
    },
    {
     "id": "v4",
     "texto": "Rede das VMs alvo em modo host-only ou rede interna, nunca expostas à internet"
    },
    {
     "id": "v5",
     "texto": "Snapshot limpo de cada VM antes de começar cada módulo"
    },
    {
     "id": "v6",
     "texto": "Cliente OpenVPN funcionando no Kali para os labs da Desec"
    }
   ]
  }
 ],
 "rotina": {
  "ferias": {
   "titulo": "Semana de férias: 25 h",
   "itens": [
    {
     "quando": "Seg a sex, 08:00",
     "texto": "Bloco 1, 2h30: 10 min de perguntas sobre o dia anterior, depois aulas novas"
    },
    {
     "quando": "10:30",
     "texto": "Pausa de 15 min, longe da tela"
    },
    {
     "quando": "10:45",
     "texto": "Bloco 2, 2h30: labs do conteúdo do dia"
    },
    {
     "quando": "13:15",
     "texto": "15 min: escrever no Obsidian, de memória, os comandos e passos do dia. Depois conferir"
    },
    {
     "quando": "Sáb e dom",
     "texto": "Livres. Só 20 min de revisão das perguntas da semana no sábado"
    }
   ],
   "nota": "5 dias × 5 h = 25 h. Natal e Ano-Novo caem nas férias de dezembro: se perder um dia, distribua as horas em 30 min a mais nos outros dias em vez de compensar num dia longo."
  },
  "normal": {
   "titulo": "Semana normal: 10 h",
   "itens": [
    {
     "quando": "Ter, 19:30",
     "texto": "2 h: perguntas sobre a semana anterior, aula nova"
    },
    {
     "quando": "Qui, 19:30",
     "texto": "2 h: aula nova e primeiro lab"
    },
    {
     "quando": "Sáb, 08:00",
     "texto": "4 h: bloco longo de labs, com pausa no meio"
    },
    {
     "quando": "Dom, 08:00",
     "texto": "2 h: revisão espaçada e anotações"
    }
   ],
   "nota": "Quatro sessões curtas em vez de uma longa distribuem o estudo pela semana, o que a pesquisa apoia. Os horários são sugestão: troque à vontade."
  },
  "sessao": [
   {
    "titulo": "Recuperar antes de assistir",
    "texto": "Responda, sem consultar, 3 a 5 perguntas sobre a sessão anterior. Erros viram cartões de revisão."
   },
   {
    "titulo": "Aula nova com pausa para prever",
    "texto": "Antes de cada demonstração, tente dizer qual comando o instrutor vai usar."
   },
   {
    "titulo": "Lab sem copiar",
    "texto": "Refaça o passo a passo sem o vídeo aberto. Volte ao vídeo só quando travar por mais de 15 min."
   },
   {
    "titulo": "Fechar explicando",
    "texto": "Escreva no Obsidian por que cada passo funcionou, não só o comando."
   }
  ]
 },
 "glossario": [
  {
   "termo": "Escopo",
   "def": "Lista de alvos, técnicas e janelas de horário que o cliente autorizou por escrito. Tudo fora dela é proibido.",
   "modulos": [
    "m01",
    "m04",
    "m42"
   ]
  },
  {
   "termo": "Regras de engajamento",
   "def": "Documento que define o que pode e o que não pode ser feito no teste, os horários e quem contatar se algo sair do controle.",
   "modulos": [
    "m04",
    "m42"
   ]
  },
  {
   "termo": "Tríade CIA",
   "def": "Confidencialidade, integridade e disponibilidade: as três propriedades que a segurança da informação protege.",
   "modulos": [
    "m03"
   ]
  },
  {
   "termo": "Hipervisor",
   "def": "Software que cria e executa máquinas virtuais, como VirtualBox e VMware.",
   "modulos": [
    "m06"
   ]
  },
  {
   "termo": "Snapshot",
   "def": "Cópia do estado de uma máquina virtual, usada para voltar a um ponto limpo depois de um lab.",
   "modulos": [
    "m06"
   ]
  },
  {
   "termo": "Shell",
   "def": "Interpretador que recebe comandos de texto e os executa no sistema operacional, como Bash e PowerShell.",
   "modulos": [
    "m07",
    "m08",
    "m13",
    "m14"
   ]
  },
  {
   "termo": "SUID",
   "def": "Permissão Unix que faz um programa rodar com os privilégios do dono do arquivo, e não de quem o executa. Fonte comum de escalação.",
   "modulos": [
    "m07",
    "m40"
   ]
  },
  {
   "termo": "HTTP",
   "def": "Protocolo da web. Cada requisição tem método (GET, POST), cabeçalhos e corpo; cada resposta tem um código de status.",
   "modulos": [
    "m09",
    "m21",
    "m39"
   ]
  },
  {
   "termo": "Cookie de sessão",
   "def": "Valor que o servidor entrega ao navegador para reconhecer o usuário logado nas requisições seguintes.",
   "modulos": [
    "m09",
    "m39"
   ]
  },
  {
   "termo": "Log",
   "def": "Registro de eventos gerado por sistemas e serviços. Mostra o que o atacante fez e o que o defensor consegue ver.",
   "modulos": [
    "m10"
   ]
  },
  {
   "termo": "Three-way handshake",
   "def": "Abertura de conexão TCP em três pacotes: SYN, SYN-ACK e ACK.",
   "modulos": [
    "m11",
    "m22",
    "m24"
   ]
  },
  {
   "termo": "Porta",
   "def": "Número de 0 a 65535 que identifica um serviço na camada de transporte, como 22 para SSH e 445 para SMB.",
   "modulos": [
    "m11",
    "m22"
   ]
  },
  {
   "termo": "Captura de pacotes",
   "def": "Gravação do tráfego de rede, geralmente em arquivo pcap, para análise posterior.",
   "modulos": [
    "m12"
   ]
  },
  {
   "termo": "OSINT",
   "def": "Inteligência de fontes abertas: informação pública sobre o alvo, como sites, registros de domínio e redes sociais.",
   "modulos": [
    "m19",
    "m20",
    "m21"
   ]
  },
  {
   "termo": "Transferência de zona",
   "def": "Pedido AXFR que copia todos os registros de um domínio. Quando o DNS permite para qualquer um, revela a rede interna.",
   "modulos": [
    "m20"
   ]
  },
  {
   "termo": "Subdomínio",
   "def": "Nome abaixo do domínio principal, como vpn.exemplo.com. Costuma expor sistemas esquecidos.",
   "modulos": [
    "m21"
   ]
  },
  {
   "termo": "Port scan",
   "def": "Varredura que descobre quais portas de um host respondem e quais serviços estão por trás delas.",
   "modulos": [
    "m22",
    "m23"
   ]
  },
  {
   "termo": "Banner grabbing",
   "def": "Ler a mensagem inicial de um serviço para descobrir nome e versão do software.",
   "modulos": [
    "m18",
    "m25"
   ]
  },
  {
   "termo": "Evasão de IDS",
   "def": "Técnicas para que a varredura ou o ataque não sejam detectados por sistemas de detecção de intrusão.",
   "modulos": [
    "m23"
   ]
  },
  {
   "termo": "SMB",
   "def": "Protocolo de compartilhamento de arquivos e impressoras do Windows, porta 445. Muito explorado em redes internas.",
   "modulos": [
    "m25",
    "m30"
   ]
  },
  {
   "termo": "CVE",
   "def": "Identificador público de uma vulnerabilidade conhecida, no formato CVE-ano-número.",
   "modulos": [
    "m26",
    "m38"
   ]
  },
  {
   "termo": "CVSS",
   "def": "Escala de 0 a 10 que mede a gravidade de uma vulnerabilidade. Usada para priorizar o relatório.",
   "modulos": [
    "m26",
    "m42"
   ]
  },
  {
   "termo": "Exploit",
   "def": "Código ou técnica que aproveita uma vulnerabilidade para fazer o sistema agir fora do previsto.",
   "modulos": [
    "m27",
    "m35",
    "m38"
   ]
  },
  {
   "termo": "Payload",
   "def": "Código que roda no alvo depois que o exploit funciona, como uma shell reversa.",
   "modulos": [
    "m27",
    "m35"
   ]
  },
  {
   "termo": "Shell reversa",
   "def": "Conexão em que o alvo liga de volta para a máquina do atacante e entrega uma shell. Passa por firewalls que bloqueiam entrada.",
   "modulos": [
    "m18",
    "m27",
    "m40"
   ]
  },
  {
   "termo": "Bind shell",
   "def": "O alvo abre uma porta e espera o atacante conectar para entregar a shell.",
   "modulos": [
    "m18",
    "m27"
   ]
  },
  {
   "termo": "Hash",
   "def": "Resumo de tamanho fixo gerado por uma função de mão única. Senhas são guardadas como hash, não em texto.",
   "modulos": [
    "m28",
    "m29",
    "m31"
   ]
  },
  {
   "termo": "Salt",
   "def": "Valor aleatório somado à senha antes do hash, para que senhas iguais gerem hashes diferentes.",
   "modulos": [
    "m28"
   ]
  },
  {
   "termo": "Hash NTLM",
   "def": "Formato de hash de senha do Windows. Não usa salt e pode ser usado diretamente em alguns ataques.",
   "modulos": [
    "m29",
    "m30"
   ]
  },
  {
   "termo": "Pass-the-hash",
   "def": "Autenticar em serviços Windows usando o hash NTLM no lugar da senha.",
   "modulos": [
    "m30"
   ]
  },
  {
   "termo": "Kerberoasting",
   "def": "Pedir tickets de serviço do Kerberos e quebrar offline a senha das contas de serviço.",
   "modulos": [
    "m30"
   ]
  },
  {
   "termo": "Domain Admin",
   "def": "Grupo com controle total de um domínio Active Directory. Costuma ser o objetivo final de um pentest interno.",
   "modulos": [
    "m30"
   ]
  },
  {
   "termo": "Ataque de dicionário",
   "def": "Testar senhas de uma lista de palavras prováveis em vez de todas as combinações possíveis.",
   "modulos": [
    "m31"
   ]
  },
  {
   "termo": "Ponteiro de instrução",
   "def": "Registrador EIP (32 bits) ou RIP (64 bits) que guarda o endereço da próxima instrução. Controlá-lo é o centro do buffer overflow.",
   "modulos": [
    "m32",
    "m33",
    "m34"
   ]
  },
  {
   "termo": "Pilha",
   "def": "Região de memória onde ficam variáveis locais e endereços de retorno das funções.",
   "modulos": [
    "m32",
    "m33",
    "m34",
    "m37"
   ]
  },
  {
   "termo": "Buffer overflow",
   "def": "Escrever além do tamanho de um buffer e sobrescrever dados vizinhos, como o endereço de retorno.",
   "modulos": [
    "m34",
    "m37"
   ]
  },
  {
   "termo": "Shellcode",
   "def": "Sequência curta de instruções de máquina injetada pelo exploit, normalmente para abrir uma shell.",
   "modulos": [
    "m35",
    "m37"
   ]
  },
  {
   "termo": "Bad characters",
   "def": "Bytes que o programa vulnerável altera ou corta, como 0x00. Precisam ficar fora do shellcode.",
   "modulos": [
    "m34",
    "m35"
   ]
  },
  {
   "termo": "DEP",
   "def": "Proteção que marca a pilha e o heap como não executáveis. No Linux aparece como NX.",
   "modulos": [
    "m36"
   ]
  },
  {
   "termo": "ASLR",
   "def": "Proteção que sorteia os endereços de memória a cada execução, para o atacante não saber onde pular.",
   "modulos": [
    "m36"
   ]
  },
  {
   "termo": "ROP",
   "def": "Return-oriented programming: encadear pedaços de código já existentes para contornar o DEP.",
   "modulos": [
    "m36"
   ]
  },
  {
   "termo": "SQL injection",
   "def": "Inserir comandos SQL em um campo da aplicação para ler ou alterar o banco de dados.",
   "modulos": [
    "m39"
   ]
  },
  {
   "termo": "XSS",
   "def": "Cross-site scripting: fazer o site executar JavaScript do atacante no navegador de outro usuário.",
   "modulos": [
    "m39"
   ]
  },
  {
   "termo": "LFI",
   "def": "Local file inclusion: fazer a aplicação ler e exibir arquivos do próprio servidor.",
   "modulos": [
    "m39"
   ]
  },
  {
   "termo": "Escalação de privilégios",
   "def": "Passar de um usuário comum para administrador ou root depois do acesso inicial.",
   "modulos": [
    "m40"
   ]
  },
  {
   "termo": "Pivoting",
   "def": "Usar uma máquina já comprometida como ponte para alcançar redes que o atacante não vê diretamente.",
   "modulos": [
    "m40"
   ]
  },
  {
   "termo": "Persistência",
   "def": "Manter o acesso ao alvo depois de reinicializações ou troca de senha.",
   "modulos": [
    "m40"
   ]
  },
  {
   "termo": "Phishing",
   "def": "Mensagem falsa que leva a vítima a clicar, entregar credenciais ou executar um arquivo.",
   "modulos": [
    "m41"
   ]
  },
  {
   "termo": "Relatório de pentest",
   "def": "Documento final com resumo executivo para a gestão e achados técnicos com evidência, impacto e correção.",
   "modulos": [
    "m42"
   ]
  },
  {
   "termo": "Handshake WPA2",
   "def": "Troca de quatro mensagens ao conectar em uma rede WPA2. Capturada, permite testar senhas offline.",
   "modulos": [
    "m45"
   ]
  }
 ],
 "ferramentas": [
  {
   "nome": "Kali Linux",
   "uso": "Distribuição Linux com as ferramentas de pentest já instaladas. É a máquina de ataque.",
   "modulos": [
    "m06",
    "m07"
   ]
  },
  {
   "nome": "VirtualBox",
   "uso": "Hipervisor gratuito para rodar Kali e Windows lado a lado.",
   "modulos": [
    "m06"
   ]
  },
  {
   "nome": "Wireshark",
   "uso": "Captura e análise de pacotes com interface gráfica.",
   "modulos": [
    "m11",
    "m12"
   ]
  },
  {
   "nome": "tcpdump",
   "uso": "Captura de pacotes pelo terminal.",
   "modulos": [
    "m12"
   ]
  },
  {
   "nome": "netcat",
   "uso": "Abre conexões TCP e UDP à mão: banner grabbing, transferência de arquivos e shells.",
   "modulos": [
    "m18",
    "m25",
    "m40"
   ]
  },
  {
   "nome": "dig",
   "uso": "Consultas DNS, incluindo pedidos de transferência de zona.",
   "modulos": [
    "m20"
   ]
  },
  {
   "nome": "theHarvester",
   "uso": "Coleta e-mails, nomes e subdomínios em fontes públicas.",
   "modulos": [
    "m19",
    "m21"
   ]
  },
  {
   "nome": "gobuster",
   "uso": "Descobre diretórios, arquivos e subdomínios por força bruta com listas.",
   "modulos": [
    "m21",
    "m39"
   ]
  },
  {
   "nome": "nmap",
   "uso": "Varredura de portas, detecção de serviços e versões, scripts NSE.",
   "modulos": [
    "m22",
    "m23",
    "m25"
   ]
  },
  {
   "nome": "Scapy",
   "uso": "Biblioteca Python para montar e enviar pacotes sob medida.",
   "modulos": [
    "m24"
   ]
  },
  {
   "nome": "enum4linux",
   "uso": "Enumeração de SMB: usuários, compartilhamentos e políticas.",
   "modulos": [
    "m25"
   ]
  },
  {
   "nome": "searchsploit",
   "uso": "Busca offline na base do Exploit-DB.",
   "modulos": [
    "m26",
    "m38"
   ]
  },
  {
   "nome": "Metasploit",
   "uso": "Framework com exploits, payloads e módulos de pós-exploração.",
   "modulos": [
    "m27",
    "m40"
   ]
  },
  {
   "nome": "msfvenom",
   "uso": "Gera payloads e shellcode em vários formatos.",
   "modulos": [
    "m27",
    "m35"
   ]
  },
  {
   "nome": "John the Ripper",
   "uso": "Quebra de hashes por dicionário e regras.",
   "modulos": [
    "m28",
    "m29",
    "m31"
   ]
  },
  {
   "nome": "hashcat",
   "uso": "Quebra de hashes acelerada por GPU.",
   "modulos": [
    "m28",
    "m29",
    "m31"
   ]
  },
  {
   "nome": "hydra",
   "uso": "Força bruta online contra SSH, FTP, HTTP e outros serviços.",
   "modulos": [
    "m31"
   ]
  },
  {
   "nome": "impacket",
   "uso": "Scripts Python para protocolos Windows: SMB, Kerberos, pass-the-hash.",
   "modulos": [
    "m29",
    "m30"
   ]
  },
  {
   "nome": "nasm",
   "uso": "Montador de Assembly x86.",
   "modulos": [
    "m32",
    "m33"
   ]
  },
  {
   "nome": "gdb",
   "uso": "Depurador do Linux. Com GEF ou PEDA fica bem mais legível.",
   "modulos": [
    "m33",
    "m37"
   ]
  },
  {
   "nome": "x64dbg",
   "uso": "Depurador do Windows para acompanhar o overflow instrução por instrução.",
   "modulos": [
    "m32",
    "m34",
    "m35"
   ]
  },
  {
   "nome": "mona.py",
   "uso": "Script do Immunity Debugger que acha offsets, bad characters e instruções JMP.",
   "modulos": [
    "m34",
    "m35"
   ]
  },
  {
   "nome": "Burp Suite",
   "uso": "Proxy que intercepta e altera requisições HTTP.",
   "modulos": [
    "m09",
    "m39"
   ]
  },
  {
   "nome": "sqlmap",
   "uso": "Detecta e explora SQL injection de forma automática.",
   "modulos": [
    "m39"
   ]
  },
  {
   "nome": "aircrack-ng",
   "uso": "Captura handshakes e testa senhas de redes WiFi.",
   "modulos": [
    "m45"
   ]
  }
 ],
 "referencias": [
  {
   "titulo": "Formação Pentest Profissional (página oficial)",
   "url": "https://desecsecurity.com/formacao",
   "modulo": "Geral",
   "tipo": "Documentação",
   "tags": "desec, curso",
   "notas": "Grade, labs, VPN, DCPT, FAQ e preço."
  },
  {
   "titulo": "Kali inside VirtualBox (guest VM)",
   "url": "https://www.kali.org/docs/virtualization/install-virtualbox-guest-vm/",
   "modulo": "Virtualização e Sistemas Operacionais",
   "tipo": "Documentação",
   "tags": "kali, vm",
   "notas": "Guia oficial do Kali para VirtualBox."
  },
  {
   "titulo": "Kali inside VMware (guest VM)",
   "url": "https://www.kali.org/docs/virtualization/install-vmware-guest-vm/",
   "modulo": "Virtualização e Sistemas Operacionais",
   "tipo": "Documentação",
   "tags": "kali, vm",
   "notas": "Guia oficial do Kali para VMware."
  },
  {
   "titulo": "Dunlosky et al. (2013) – Improving Students’ Learning With Effective Learning Techniques",
   "url": "https://doi.org/10.1177/1529100612453266",
   "modulo": "Geral",
   "tipo": "Artigo científico",
   "tags": "estudo, evidência",
   "notas": "Prática de testes e prática distribuída: utilidade alta. Releitura e grifo: utilidade baixa."
  }
 ]
};
