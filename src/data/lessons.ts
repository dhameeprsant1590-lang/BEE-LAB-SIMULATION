export type LessonSection = { heading: string; body: string; formula?: string; points?: string[] };
export const lessonSections: Record<string, LessonSection[]> = {
  'ohms-law': [
    { heading:'Physical meaning', body:'Voltage is energy transferred per unit charge. Current is charge flow per unit time. Resistance is the ratio of voltage to current for an ohmic element.', formula:'1 V = 1 J/C  ·  1 A = 1 C/s  ·  1 Ω = 1 V/A' },
    { heading:'V–I characteristic', body:'For a fixed resistor at constant temperature, the V versus I graph is a straight line through the origin. Its slope is R when voltage is plotted vertically against current.', formula:'V = IR  →  slope (V/I) = R' },
    { heading:'Conditions and limits', body:'Ohm’s law describes an ohmic relationship over a range where physical conditions stay effectively constant. Filament lamps and semiconductor devices can be nonlinear; their instantaneous ratio V/I need not stay constant.', points:['Use consistent SI units before substituting.','A negative sign can describe reference direction; resistance itself is nonnegative for a passive resistor.','For an ideal short, R → 0; do not divide by zero.'] },
  ],
  'current-divider': [
    { heading:'Why current divides inversely', body:'Parallel branches share the same voltage. Since Iₖ = V/Rₖ, a lower-resistance branch carries more current. The branch currents sum to the source current.', formula:'Iₖ = Iₜ (1/Rₖ) / Σⱼ(1/Rⱼ)' },
    { heading:'Two-branch shortcut', body:'For two parallel resistors, the current in one branch uses the other branch resistance in the numerator. This is the inverse relationship in a compact form.', formula:'I₁ = Iₜ R₂/(R₁+R₂)  ·  I₂ = Iₜ R₁/(R₁+R₂)' },
    { heading:'Check the result', body:'The branch-current sum must equal the total current. Every branch current should have the source-current direction for a passive parallel network driven by a positive source current.', points:['For n branches, calculate conductances Gₖ = 1/Rₖ.','Do not use the two-resistor shortcut unchanged for three or more branches.','A load connected across the output is another parallel branch.'] },
  ],
  'voltage-divider': [
    { heading:'Series relationship', body:'A series string has one current through each element. The total resistance is the sum, so each resistor receives a share of the source voltage proportional to its resistance.', formula:'Vₖ = Vₜ Rₖ / ΣⱼRⱼ' },
    { heading:'Two-resistor divider', body:'For an output measured across R₂ in a series pair, the output is the input multiplied by R₂ divided by the total resistance.', formula:'Vₒᵤₜ = Vᵢₙ R₂/(R₁+R₂)' },
    { heading:'Loaded divider', body:'A load across the output is in parallel with the lower divider resistor. Replace that section with its parallel equivalent before applying the divider equation.', formula:'R_lower,eq = R₂ ∥ R_L = R₂R_L/(R₂+R_L)' , points:['An unloaded formula is only accurate when the load draws negligible current.','Check that all resistor drops sum to the source voltage.'] },
  ],
  'kirchhoffs-laws': [
    { heading:'KCL — charge conservation', body:'At a node, choose a sign convention and add algebraic currents. Current entering equals current leaving when no charge accumulates at the node.', formula:'Σ Iₙ = 0' },
    { heading:'KVL — energy conservation', body:'Choose a loop direction and traverse the closed path. Count a rise or drop according to the direction of traversal and each element’s reference polarity.', formula:'Σ Vₙ = 0' },
    { heading:'Reliable equation setup', body:'Assign reference directions even when unknown. Solve the signed equations; a negative answer means the actual direction is opposite to the reference.', points:['At a resistor, passive sign convention gives V = IR when current enters the marked positive terminal.','Keep source rises and drops consistent through the entire loop.','Check KCL at nodes and KVL around independent loops after solving.'] },
  ],
  'thevenins-theorem': [
    { heading:'Equivalent at a pair of terminals', body:'For a linear two-terminal network, the terminal behavior can be represented by Vₜₕ in series with Rₜₕ. Vₜₕ is the open-circuit terminal voltage.', formula:'Vₜₕ = Vₒ꜀' },
    { heading:'Find equivalent resistance', body:'With independent sources deactivated, ideal voltage sources become shorts and ideal current sources become opens. Then find the resistance looking into the terminals. Alternatively, use Rₜₕ = Vₒ꜀/Iₛ꜀ when that ratio is well-defined.', formula:'Rₜₕ = R_seen with independent sources deactivated' },
    { heading:'Dependent-source caution', body:'Do not deactivate dependent sources. Keep them active and use a test source at the terminals to find Rₜₕ = V_test/I_test, or use a valid open/short terminal relation.', points:['Remove the load to find the open-circuit voltage.','Reconnect the load only after finding Vₜₕ and Rₜₕ.','For a load R_L, I_L = Vₜₕ/(Rₜₕ+R_L).'] },
  ],
  'delta-star': [
    { heading:'Terminal equivalence', body:'A Δ and a Y network are equivalent when the resistance measured between A–B, B–C and C–A is unchanged. The transformation is useful when the original network cannot be reduced by series and parallel rules alone.' },
    { heading:'Delta to star', body:'For each Y arm, multiply the two Δ resistors touching that terminal and divide by the sum of all three Δ resistors.', formula:'R_A = R_AB R_CA/ΣΔ  ·  R_B = R_AB R_BC/ΣΔ  ·  R_C = R_BC R_CA/ΣΔ' },
    { heading:'Star to delta', body:'For each Δ side, sum the three pairwise products of Y arms and divide by the opposite Y arm.', formula:'R_AB = (R_A R_B + R_B R_C + R_C R_A)/R_C' },
    { heading:'Derivation idea', body:'Leave the third terminal open while measuring a pair. Between A and B, the Y network reduces to R_A + R_B; the Δ network reduces to R_AB in parallel with (R_CA + R_BC). Equate the corresponding pair resistances for A–B, B–C and C–A, then solve the three equations to obtain the transformation formulas.', points:['Use the full equations for unequal arms; the equal-resistor shortcut applies only to a balanced network.','In a bridge, identify which three-terminal subnetwork blocks direct series/parallel reduction.','Choose a direction that creates a simple series or parallel pair next.'] },
  ],
  'nodal-analysis': [
    { heading:'Reference and node voltages', body:'A node voltage is measured relative to the selected reference node. Choose a convenient ground, often one connected to the most elements, to reduce the number of unknowns.' },
    { heading:'Conductance form of KCL', body:'For a resistor between unknown nodes i and j, the current leaving i is (Vᵢ−Vⱼ)/R. Collecting these currents gives a linear system.', formula:'Gᵢᵢ = sum of conductances at node i  ·  Gᵢⱼ = −gᵢⱼ' },
    { heading:'Voltage sources and supernodes', body:'A voltage source between two non-reference nodes creates a supernode: write KCL around the enclosing boundary and add the source voltage constraint. If a source joins a node to reference, that node voltage is known directly.', points:['Write one KCL equation for each independent unknown node.','Keep branch-current signs consistent.','After solving, calculate branch currents and verify KCL.'] },
  ],
};
