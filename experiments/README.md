# 🧪 Experiments

> Espaço dedicado à exploração, validação e evolução de ideias ao longo da linha de pesquisa.

---

## 📌 Visão geral

A pasta reúne experimentos independentes, cada um representando uma hipótese, abordagem ou variação metodológica.

Cada experimento deve ser:
- Reprodutível e versionado;
- Modular e interpretável;
- Acompanhado de procedência e limitações;
- Avaliado com protocolo explícito.

## 🔬 Pipeline de rastreabilidade

O experimento Brain Tumor MRI já possui registro automático de execução. Consulte
[Experiment tracking and provenance](braintumor/EXPERIMENT_TRACKING.md).

O padrão mínimo de cada experimento deve registrar:
- Procedência e versão dos dados;
- Unidade de análise (imagem, exame, paciente ou outra);
- Estratégia de divisão e prevenção de vazamento;
- Pré-processamento, augmentations e sementes;
- Configuração e ambiente computacional;
- Hashes de dados, configuração e artefatos;
- Métricas, incerteza, limitações e uso pretendido.

Informações indisponíveis devem ser marcadas como desconhecidas. Uma divisão por imagem
não comprova independência por paciente. Dados privados ou identificáveis não devem ser
publicados no repositório.
