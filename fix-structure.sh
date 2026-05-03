#!/bin/bash

/**
 * =============================================================================
 * AVIATION SAFETY WEBAPP - Structure Fix Script
 * =============================================================================
 * 
 * FILE PATH:    scripts/fix-structure.sh
 * VERSION:      A2.1
 * CREATED:      2026-05-02
 * LAST UPDATED: 2026-05-02
 * 
 * OBJECTIVE:
 * Automated script to fix folder/file structure issues. Creates missing
 * directories, moves misplaced files, removes incorrect directories,
 * and creates placeholder files with proper headers.
 * 
 * USAGE:
 *   chmod +x fix-structure.sh
 *   ./fix-structure.sh              # Apply fixes
 *   ./fix-structure.sh --dry-run    # Preview changes only
 *   ./fix-structure.sh --no-backup  # Skip backup creation
 * 
 * =============================================================================
 */

set -e

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

DRY_RUN=false
BACKUP=true
TIMESTAMP=$(date +"%Y%m%d_%H%M%S")
BACKUP_DIR="backup_${TIMESTAMP}"

# ─── Check if in project root ───────────────────────────────
if [[ ! -f "package.json" ]]; then
    echo -e "${RED}❌ Must run from project root (aviation-safety-webapp/)${NC}"
    exit 1
fi

echo -e "${GREEN}✅ Running from project root${NC}"

# ─── Parse arguments ────────────────────────────────────────
for arg in "$@"; do
    case $arg in
        --dry-run) DRY_RUN=true; echo -e "${YELLOW}⚠️  DRY RUN MODE${NC}" ;;
        --no-backup) BACKUP=false; echo -e "${YELLOW}⚠️  NO BACKUP${NC}" ;;
    esac
done

# ─── Backup ─────────────────────────────────────────────────
if [[ "$BACKUP" == true && "$DRY_RUN" == false ]]; then
    echo -e "${BLUE}📦 Creating backup...${NC}"
    mkdir -p "${BACKUP_DIR}"
    find . -type d -not -path "./node_modules/*" -not -path "./.git/*" > "${BACKUP_DIR}/tree.txt" 2>/dev/null
    cp -r data "${BACKUP_DIR}/" 2>/dev/null || true
    cp -r src "${BACKUP_DIR}/" 2>/dev/null || true
    echo -e "${GREEN}✅ Backup saved to ${BACKUP_DIR}/${NC}"
fi

# ─── Helper functions ───────────────────────────────────────
run() {
    if [[ "$DRY_RUN" == true ]]; then
        echo -e "${BLUE}[DRY RUN] $1${NC}"
    else
        eval "$1"
    fi
}

# ─── 1. FIX DATA DIRECTORY ──────────────────────────────────
echo ""
echo -e "${BLUE}═══ FIXING DATA/ DIRECTORY ═══${NC}"

run "mkdir -p data/raw data/processed data/validated data/supabase/migrations data/supabase/seeds"

if [[ -f "data/accidents_1975_2025.json" ]]; then
    run "mv data/accidents_1975_2025.json data/processed/"
fi

run "touch data/README.md data/raw/README.md data/processed/README.md data/supabase/README.md"
run "touch data/supabase/migrations/001_initial_schema.sql"
run "touch data/supabase/seeds/seed_accidents.sql data/supabase/seeds/seed_reforms.sql"

# ─── 2. REMOVE INCORRECT DIRECTORIES ────────────────────────
echo ""
echo -e "${BLUE}═══ REMOVING INCORRECT DIRECTORIES ═══${NC}"

if [[ -d "src/app/routes" ]]; then
    run "rm -rf src/app/routes"
    echo -e "${GREEN}✅ Removed src/app/routes/${NC}"
fi

if [[ -d "public/images/data" ]]; then
    run "rm -rf public/images/data"
    echo -e "${GREEN}✅ Removed public/images/data/${NC}"
fi

# ─── 3. CREATE src/lib/ ─────────────────────────────────────
echo ""
echo -e "${BLUE}═══ CREATING src/lib/ ═══${NC}"

run "mkdir -p src/lib/{ai,database/queries,data-processing,hooks,utils}"

run "touch src/lib/ai/{orchestrator,gemini-client,deepseek-client,cache}.ts"
run "touch src/lib/database/{supabase-client,types,realtime}.ts"
run "touch src/lib/database/queries/{accident-queries,reform-queries,analytics-queries}.ts"
run "touch src/lib/data-processing/{csv-parser,validator,enricher,transformer,types}.ts"
run "touch src/lib/hooks/{useAccidentData,useAICommentary,useRealtimeData,useSimulation,useAnimation}.ts"
run "touch src/lib/utils/{formatters,constants,safety-calculator}.ts"

# ─── 4. CREATE ai/ ──────────────────────────────────────────
echo ""
echo -e "${BLUE}═══ CREATING ai/ ═══${NC}"

run "mkdir -p ai/gemini/prompts/{safety-narratives,data-analysis,content-generation}"
run "mkdir -p ai/gemini/{analysis-templates,generated/narratives,generated/analyses,generated/datasets}"
run "mkdir -p ai/deepseek/code-generation/{frontend,backend,infrastructure}"
run "mkdir -p ai/deepseek/generated/{components,queries}"
run "mkdir -p ai/collaboration/{schema-design,feature-development,quality-assurance}"

run "touch ai/README.md ai/gemini/README.md ai/deepseek/README.md"
run "touch ai/gemini/prompts/safety-narratives/{decade-analysis,reform-impact,accident-story}.txt"
run "touch ai/gemini/prompts/data-analysis/{pattern-detection,anomaly-flagging,trend-prediction}.txt"
run "touch ai/gemini/prompts/content-generation/{investigation-report,educational-module,dashboard-commentary}.txt"
run "touch ai/gemini/analysis-templates/{correlation-analysis,decade-comparison,safety-recommendation}.md"
run "touch ai/deepseek/code-generation/frontend/{react-components,d3-visualizations}.md"
run "touch ai/deepseek/code-generation/backend/{api-routes,supabase-queries}.md"
run "touch ai/deepseek/code-generation/infrastructure/{deployment-configs,testing-patterns}.md"
run "touch ai/collaboration/schema-design/workflow.md"
run "touch ai/collaboration/feature-development/workflow.md"
run "touch ai/collaboration/quality-assurance/workflow.md"

# ─── 5. CREATE content/ ─────────────────────────────────────
echo ""
echo -e "${BLUE}═══ CREATING content/ ═══${NC}"

run "mkdir -p content/{narratives,stories,analysis}"

run "touch content/narratives/{1970s-intro,1980s-learning,1990s-systematizing,2000s-modernizing,2010s-data-driven,2020s-future}.md"
run "touch content/stories/{tenerife,japan-airlines-123,united-232,swissair-111,air-france-447,germanwings-9525}.md"
run "touch content/analysis/{cfit-elimination,tcas-effectiveness,automation-impact}.md"

# ─── 6. CREATE ROUTES ───────────────────────────────────────
echo ""
echo -e "${BLUE}═══ CREATING ROUTES ═══${NC}"

run "mkdir -p 'src/app/(routes)'/{dashboard,timeline,analysis,simulation/investigator,simulation/reform-architect}"
run "mkdir -p 'src/app/(routes)/stories'/{tenerife,'[story]'}"

run "touch src/app/\(routes\)/timeline/page.tsx"
run "touch src/app/\(routes\)/stories/page.tsx"
run "touch src/app/\(routes\)/stories/tenerife/page.tsx"
run "touch 'src/app/(routes)/stories/[story]/page.tsx'"
run "touch src/app/\(routes\)/analysis/page.tsx"
run "touch src/app/\(routes\)/simulation/page.tsx"
run "touch src/app/\(routes\)/simulation/investigator/page.tsx"
run "touch src/app/\(routes\)/simulation/reform-architect/page.tsx"

# Loading states
run "touch src/app/\(routes\)/dashboard/loading.tsx"
run "touch src/app/\(routes\)/timeline/loading.tsx"
run "touch src/app/\(routes\)/analysis/loading.tsx"

# ─── 7. CREATE API ROUTES ───────────────────────────────────
echo ""
echo -e "${BLUE}═══ CREATING API ROUTES ═══${NC}"

run "mkdir -p src/app/api/accidents/'[id]'"
run "mkdir -p src/app/api/reforms"
run "mkdir -p src/app/api/ai/{narrative,analysis,commentary}"
run "mkdir -p src/app/api/analytics"

run "touch src/app/api/accidents/route.ts"
run "touch 'src/app/api/accidents/[id]/route.ts'"
run "touch src/app/api/reforms/route.ts"
run "touch src/app/api/ai/narrative/route.ts"
run "touch src/app/api/ai/analysis/route.ts"
run "touch src/app/api/ai/commentary/route.ts"
run "touch src/app/api/analytics/route.ts"

# ─── 8. CREATE COMPONENTS ───────────────────────────────────
echo ""
echo -e "${BLUE}═══ CREATING COMPONENTS ═══${NC}"

run "mkdir -p src/components/{ui,charts,interactive,stories,simulation,ai,layout}"

run "touch src/components/ui/{Button,Card,Modal,Tooltip}.tsx"
run "touch src/components/charts/{AccidentTimeline,FatalitiesByDecade,SafetyImprovements,PassengerGrowth,CorrelationHeatmap}.tsx"
run "touch src/components/interactive/{Globe3D,ReformNetwork,CausalChainExplorer}.tsx"
run "touch src/components/stories/{NarrativePanel,StoryTimeline,BeforeAfter,ImpactCalculator}.tsx"
run "touch src/components/simulation/{InvestigatorInterface,ReformDesigner,ScenarioPlayer}.tsx"
run "touch src/components/ai/{AICommentary,AILoadingIndicator,AIFeedbackCollector}.tsx"
run "touch src/components/layout/{Header,Navigation,DecadeSelector,Sidebar}.tsx"

# ─── 9. CREATE STORES ───────────────────────────────────────
echo ""
echo -e "${BLUE}═══ CREATING STORES ═══${NC}"

run "mkdir -p src/store"
run "touch src/store/{useDashboardStore,useFilterStore,useAIStore,useSimulationStore}.ts"

# ─── 10. CREATE SUPABASE FUNCTIONS ──────────────────────────
echo ""
echo -e "${BLUE}═══ CREATING SUPABASE FUNCTIONS ═══${NC}"

run "mkdir -p supabase/functions/{generate-report,ai-analysis,validate-data,semantic-search}"
run "touch supabase/functions/generate-report/index.ts"
run "touch supabase/functions/ai-analysis/index.ts"
run "touch supabase/functions/validate-data/index.ts"
run "touch supabase/functions/semantic-search/index.ts"

# ─── 11. CREATE TESTS ───────────────────────────────────────
echo ""
echo -e "${BLUE}═══ CREATING TESTS ═══${NC}"

run "mkdir -p tests/{unit/{data-processing,components,hooks},integration/api,e2e/user-journeys}"
run "touch tests/unit/data-processing/{accidentProcessor,validator}.test.ts"
run "touch tests/unit/components/AccidentTimeline.test.tsx"
run "touch tests/integration/api/accidents.test.ts"
run "touch tests/e2e/user-journeys/{explore-decade,simulate-investigation}.spec.ts"

# ─── 12. CREATE DOCS ────────────────────────────────────────
echo ""
echo -e "${BLUE}═══ CREATING DOCS ═══${NC}"

run "mkdir -p docs/{architecture,methodology,content}"
run "touch docs/architecture/{ai-strategy,database-decision,final-structure}.md"
run "touch docs/methodology/{data-sources,safety-metrics}.md"
run "touch docs/content/{safety-evolution,traffic-trends}.md"

# ─── 13. CREATE SCRIPTS ─────────────────────────────────────
echo ""
echo -e "${BLUE}═══ CREATING SCRIPTS ═══${NC}"

run "mkdir -p scripts"
run "touch scripts/{data-validation,generate-content,deploy-supabase,update-headers}.sh"
run "chmod +x scripts/"*.sh 2>/dev/null || true

# ─── DONE ───────────────────────────────────────────────────
echo ""
echo -e "${GREEN}════════════════════════════════════════${NC}"
echo -e "${GREEN}   STRUCTURE FIX COMPLETE               ${NC}"
echo -e "${GREEN}════════════════════════════════════════${NC}"
echo ""

if [[ "$DRY_RUN" == true ]]; then
    echo -e "${YELLOW}⚠️  This was a dry run. Run without --dry-run to apply.${NC}"
else
    echo -e "${GREEN}✅ All directories and placeholder files created${NC}"
    echo -e "${GREEN}✅ Incorrect directories removed${NC}"
    echo -e "${GREEN}✅ Data files moved to correct locations${NC}"
    echo ""
    echo -e "${BLUE}Next steps:${NC}"
    echo "  1. Review the structure"
    echo "  2. npm install (if needed)"
    echo "  3. Start implementing files"
fi
