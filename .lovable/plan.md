

# Restore Tabbed UI for AI Analysis Results

## Overview
Restore the previous tabbed interface for the AI Analysis Results section in the Pest Finder component. The current flat layout will be replaced with a structured tabbed view for better organization.

## Current State
The AI Analysis Results section currently displays all information in a linear format with each section stacked vertically (Symptoms & Cause, Life Cycle, Chemical Treatment, Organic Treatment, Prevention).

## Proposed Changes

### UI Structure to Implement:

```text
+------------------------------------------+
|  CROP NAME: [value]                      |
|  CROP SCIENTIFIC NAME: [value]           |
|  DISEASE NAME: [value]                   |
|  PEST NAME: [value]                      |
|                                          |
|  [Urgency Badge]                         |
|                                          |
| +--------------------------------------+ |
| | Symptoms | Life Cycle | Chemical |    | |
| | & Cause  |            | Treatment|    | |
| +--------------------------------------+ |
| | Organic Treatment | Prevention       | |
| +--------------------------------------+ |
|                                          |
| [Tab Content Area]                       |
|                                          |
| [Analyze New Image Button]               |
+------------------------------------------+
```

### Implementation Details:

1. **Basic Info Section** (top)
   - Keep the numbered list format:
     - 1. CROP NAME: [value]
     - 2. CROP SCIENTIFIC NAME: [value]
     - 3. DISEASE NAME: [value]  
     - 4. PEST NAME: [value]
   - Labels highlighted with bold and color styling

2. **Urgency Badge**
   - Display below the basic info

3. **Tabbed Interface**
   - Use the existing `Tabs`, `TabsList`, `TabsTrigger`, `TabsContent` components from `@/components/ui/tabs`
   - 5 tabs with icons:
     - Symptoms & Cause (with leaf/refresh icon)
     - Life Cycle (with refresh/cycle icon)
     - Chemical Treatment (with droplets icon)
     - Organic Treatment (with leaf icon)
     - Prevention (with alert triangle icon)

4. **Tab Content**
   - Each tab displays its corresponding content
   - Consistent styling with pre-line whitespace preservation

5. **Analyze New Image Button**
   - Keep at the bottom of the card

---

## Technical Details

**File to Modify:**
- `src/components/dashboard/PestFinder.tsx` (lines 462-534)

**Components Used:**
- Already imported: `Tabs, TabsContent, TabsList, TabsTrigger` from line 6
- Icons already imported: `AlertTriangle, Leaf, Droplets, RefreshCcw` from line 9

**Changes:**
- Replace the current linear stacked sections with a `Tabs` component
- Create 5 `TabsTrigger` buttons with icons
- Create 5 `TabsContent` sections for each tab
- Maintain the basic info and urgency badge above the tabs

