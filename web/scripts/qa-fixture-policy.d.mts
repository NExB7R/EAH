export declare const EAH_PRODUCTION_PROJECT_REF: string
export declare const EAH_PRELAUNCH_TARGET_MODE: string
export declare const EAH_PRELAUNCH_CONFIRMATION: string
export declare const EAH_PRELAUNCH_BACKUP_MAX_AGE_MS: number

export declare function assertQaProjectTarget(options: {
  supabaseUrl: string
  allowedProjectRef: string
  appSupabaseUrl?: string
  targetMode?: string
  prelaunchConfirmation?: string
  backupManifestPath?: string
  productionProjectRef?: string
}): string

export declare function getSupabaseProjectRef(rawUrl: string): string
export declare function buildFixtureSlug(batchCode: string, suffix: string): string
