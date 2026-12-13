export type Experiment = {
  id: string; name: string; path: string; status: string; dataset: string;
  model: string; task: string; date: string; metrics: Record<string, number>;
  outputs: number; files: string[]; source?: string; kind?: string;
};
export type DashboardData = {
  generated_at: string; repository: string; total_experiments: number;
  experiments: Experiment[]; metrics_available: string[]; warnings: string[]; runs: PublicRun[]; models: RegistryModel[];
};
export type VisualAsset = {
  id: string; title: string; description: string; path: string;
  category: "medical-imaging" | "explainability" | "synthetic";
  image_origin: "public_dataset" | "synthetic" | "derived_result";
  dataset?: string; license?: string; modality?: string; organ?: string;
  experiment?: string; method?: string; source_url?: string;
  approved_for_publication: boolean; disclaimer?: string;
};
export type VisualManifest = { generated_at?: string | null; assets: VisualAsset[] };

export type PublicRun = { run_id:string; experiment:string; status:string; provenance:string; recorded_at?:string; metrics_source?:string; patient_level_independence_verified?:boolean };
export type RegistryModel = { model_name:string; version:string; status:string; description:string; task?:Record<string,any>; dataset?:Record<string,any>; architecture?:Record<string,any>; metrics?:Record<string,any>; clinical_safety?:Record<string,any>; evaluation?:Record<string,any>; links?:Record<string,string> };
