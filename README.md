# S.I.M.E.E.

![HTML](https://img.shields.io/badge/HTML-18181B?style=flat-square&logo=html5)
![CSS](https://img.shields.io/badge/CSS-18181B?style=flat-square&logo=css)
![JavaScript](https://img.shields.io/badge/JavaScript-18181B?style=flat-square&logo=javascript)
![Firebase Admin](https://img.shields.io/badge/Firebase_Admin-18181B?style=flat-square&logo=firebase)

> Interface web do **Sistema Inteligente de Monitoramento de Equipamentos Elétricos (S.I.M.E.E.)**.  
> Projeto acadêmico desenvolvido em equipe no **SENAI** (sem fins comerciais).

## Visão geral

O **S.I.M.E.E.** é uma solução baseada em Internet das Coisas (IoT) voltada ao monitoramento das condições ambientais e do consumo energético de equipamentos elétricos.

A partir de leituras de sensores de luminosidade, presença e corrente/energia em tempo real, a plataforma centraliza os dados e os disponibiliza para visualização em um painel interativo. O sistema permite acompanhar o estado de operação dos equipamentos, configurar parâmetros de monitoramento e estimar o consumo energético e o custo mensal, apoiando uma gestão mais eficiente da energia elétrica.

## Tecnologias

- **HTML** - Estrutura.
- **CSS** - Estilização.
- **JavaScript** - Linguagem.

## Estrutura

```text
assets/                      # Logo do app
css/                         # Estilização
js/                          # DOM
 |- config/                  # Configurações
 |- features/                # Funcionalidades
   |- auth/                  # Autenticação
   |- dashboard/             # Painel
   |- device/                # Dispositivos
   |- landing/               # Landing page
   |- profile/               # Perfil do usúario
   |- push/                  # Envio de alertas
 |- libs/                    # Infraestrutura
 |- shared/                  # Arquivos compartilhados
|- public/                   # Ícones do app
|- dashboard.html            # Página do painel geral
|- device.html               # Página do dispositivo
|- firebase-messaging-sw.js  # Envio de notificações
|- index.html                # Landing page
|- signin.html               # Página de login
|- signup.html               # Página de cadastro
```

## Como executar

> **Pré-requisitos**: API rodando e projeto no Firebase.

1. Clone o repositório:

```bash
git clone https://github.com/kauanpinto/simee-web.git
cd simee-web
```

2. Troque as variáveis em `config/` pela a do seu projeto.

3. Inicie o `index.html` no navegador.

A interface web estará disponível em http://localhost:5500.

## Autores

- **[Everson Miranda](https://github.com/eversonMI)**
- **[Kauan Fernando](https://github.com/kauanpinto)**
- **[Leonardo Felipe](https://github.com/LeonardoFelipe24)**
- **[Simon Henrique](https://github.com/SimHen90)**
