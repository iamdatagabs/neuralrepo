# 🧠 neuralrepo
### Medical Imaging · Generalization · TinyML · Domain Adaptation

<p align="center">
  <img src="https://img.shields.io/badge/Python-3.10+-blue?logo=python"/>
  <img src="https://img.shields.io/badge/Code%20License-MIT-green"/>
  <img src="https://img.shields.io/badge/Status-Research-orange"/>
  <img src="https://img.shields.io/badge/TinyML-Efficient%20AI-blueviolet"/>
  <img src="https://img.shields.io/badge/Domain%20Adaptation-Generalization-blueviolet"/>
  <img src="https://img.shields.io/badge/Made%20with-Colab-F9AB00?logo=googlecolab"/>
</p>

<p align="center">
  Pesquisa em Deep Learning para imagens médicas heterogêneas, com foco em generalização e eficiência computacional
</p>

---

**Portfólio:** [Gabriel Passos — Engineering Portfolio](https://iamdatagabs.github.io/iamdatagabs/portfolio/) · **Código:** [GitHub](https://github.com/iamdatagabs/neuralrepo)

## ✨ Sobre o Projeto

Este repositório reúne experimentos em aprendizado profundo, com foco em:

- Classificação e análise de imagens médicas
- **TinyML** (modelos eficientes e leves)
- **Domain Adaptation** (generalização entre domínios)

O objetivo é construir um framework experimental reprodutível para comparar arquiteturas e estratégias de forma organizada.

---

## 🎯 Objetivos

- Comparar arquiteturas de redes neurais
- Investigar técnicas de compressão (quantização e pruning)
- Avaliar métodos de Domain Adaptation (DANN, CORAL, MMD)
- Promover reprodutibilidade científica

---

## 🧪 Datasets

Os datasets externos são obtidos diretamente de suas fontes. Eles não são automaticamente cobertos pela licença MIT deste repositório.

- **Nigeria Chest X-Ray Dataset** — [Kaggle](https://www.kaggle.com/datasets/aminumusa/nigeria-chest-x-ray-dataset)
- **Enhanced MRI Brain Tumor Classification** — [Kaggle](https://www.kaggle.com/code/farzadnekouei/enhanced-mri-brain-tumor-classification)
- **Lung Cancer Prediction on Image Data** — [Kaggle](https://www.kaggle.com/code/adityamahimkar/lung-cancer-prediction-on-image-data/notebook)
- **Brain MRI Images for Brain Tumor Detection** — [Kaggle](https://www.kaggle.com/datasets/navoneel/brain-mri-images-for-brain-tumor-detection)

Consulte os termos de cada fonte antes de baixar, usar, modificar ou redistribuir dados. Para o dataset Brain MRI, a situação de licenciamento está documentada em [experiments/braintumor/DATASET_LICENSE.md](experiments/braintumor/DATASET_LICENSE.md).

---

## 🗂️ Estrutura do Projeto

```text
repo/
├── data/                         # Dados locais; não presumir que sejam publicáveis
├── cohorts/                      # Definições computacionais de populações de estudo
├── src/                           # Núcleo reutilizável de IA
├── studies/                       # Estudos e métricas agregadas
├── registry/                      # Rastreabilidade e reprodutibilidade
├── results/                       # Resultados consolidados
├── notebooks/                     # Exploração e análise
├── scripts/                       # Automação de pipelines
├── configs/                       # Configurações globais
├── tests/                         # Testes de integridade
├── .github/workflows/             # CI e deploy
├── requirements.txt
├── README.md
└── LICENSE
```

---

## 🚀 Como rodar

```bash
pip install -r requirements.txt
```

Consulte as instruções específicas de cada experimento para executar seus pipelines.

---

## 🔁 Reprodutibilidade

Os experimentos devem registrar configurações, versões de dados, métricas e limitações metodológicas. Dados clínicos privados, identificáveis ou sem autorização explícita não devem ser enviados ao repositório.

---

## 🧠 Linhas de Pesquisa

### ⚡ TinyML
- Quantização
- Pruning
- Modelos leves para edge

### 🌍 Domain Adaptation
- DANN
- CORAL
- MMD

---

## 🔎 Experimentos e interfaces exploratórias

### Relevância para pesquisa biomédica e doenças raras

O framework pode apoiar estudos de imagem biomédica em condições de baixa prevalência quando houver conjuntos de dados adequados, fenotipagem confiável e desenho de validação compatível. Isso exige estratégias explícitas para amostras pequenas e desbalanceadas, validação por paciente e por centro, quantificação de incerteza, análise de subgrupos e documentação de limitações. **O repositório atual não deve ser descrito como um estudo de doença rara**: os experimentos e bases listados são demonstrativos e não constituem validação em populações raras.


O dashboard inclui laboratórios didáticos de calibração, Decision Curve Analysis, bootstrap de ROC-AUC, análise de subgrupos e monitoramento sintético de domain drift. Esses módulos demonstram métodos com dados gerados e não avaliam o classificador MRI nem dados hospitalares. Consulte [Model Cards](docs/model-cards/brain-tumor-mri.md) e [Domain generalization and drift](docs/GENERALIZATION_AND_DRIFT.md).

Além dos notebooks e pipelines de treinamento, o dashboard reúne ferramentas experimentais para explorar regiões de interesse em imagens de ressonância magnética cerebral e comparar visualmente exemplos rotulados como **NORMAL** e **TUMOR**. Os componentes estão em [`MRIExplorer.tsx`](dashboard/src/features/imaging/MRIExplorer.tsx) e [`VisualExplorer.tsx`](dashboard/src/features/imaging/VisualExplorer.tsx).

Essa interface tem finalidade de inspeção e demonstração computacional. A visualização não constitui laudo, classificação clínica validada ou ferramenta de apoio diagnóstico. A interpretação permanece dependente da origem, qualidade, anotação e licença dos dados utilizados.

### Escopo e maturidade

- O foco do repositório é pesquisa experimental em representação, generalização e eficiência de modelos.
- Experimentos com diferentes bases não devem ser interpretados como validação externa entre hospitais ou populações sem desenho e avaliação específicos.
- Métricas devem ser acompanhadas de protocolo de divisão de dados, prevenção de vazamento, calibração quando pertinente e análise de erros.
- Não utilizar dados pessoais ou imagens identificáveis de pacientes sem base legal, autorização e salvaguardas apropriadas. O repositório também documenta governança de dados e modelos em [`governance/data`](governance/data/), [`governance/models`](governance/models/) e [`governance/audit`](governance/audit/).

---

## 📜 Licença e direitos de terceiros

O código-fonte e a documentação autoral deste repositório são disponibilizados sob a licença MIT, conforme o arquivo [LICENSE](LICENSE), salvo indicação específica em contrário.

**Datasets, imagens médicas, artigos, marcas, logotipos e outros materiais de terceiros não são relicenciados pela MIT.** Cada item permanece sujeito aos direitos e termos definidos por seus respectivos titulares e fontes. A presença de um arquivo neste repositório não constitui declaração de que ele pode ser redistribuído.

Antes de publicar figuras derivadas de dados de terceiros, verifique a licença aplicável, a atribuição exigida, as restrições de uso e a ausência de informações identificáveis.

---

## 👤 Autoria e afiliação

**Gabriel Passos de Jesus** é o autor e desenvolvedor deste repositório.

- **Formação:** Mestrado em Ciência da Computação (Computação Aplicada), Universidade Estadual de Ponta Grossa (UEPG)
- **ORCID:** [0000-0001-5813-7462](https://orcid.org/0000-0001-5813-7462)
- **GitHub:** [@iamdatagabs](https://github.com/iamdatagabs)

A autoria identifica a responsabilidade pelo desenvolvimento do software e não implica endosso institucional aos resultados apresentados.

## 🔗 Links

- LinkedIn: https://linkedin.com/in/passosgabriel
- Lattes: http://lattes.cnpq.br/9928924222649468
- ORCID: https://orcid.org/0000-0001-5813-7462
- GitHub: https://github.com/iamdatagabs
