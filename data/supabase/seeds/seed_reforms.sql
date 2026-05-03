-- =============================================================================
-- AVIATION SAFETY WEBAPP - Seed Data: Safety Reforms
-- =============================================================================
-- 
-- FILE PATH:    data/supabase/seeds/seed_reforms.sql
-- VERSION:      A2.1
-- CREATED:      2026-05-02
-- LAST UPDATED: 2026-05-02
-- 
-- OBJECTIVE:
-- Seeds the safety_reforms table with major aviation safety reforms
-- implemented between 1975-2025. Each reform includes implementation
-- timeline, estimated lives saved, and links to triggering accidents.
-- 
-- =============================================================================

-- ============================================================================
-- COMMUNICATION & CREW REFORMS
-- ============================================================================

-- Crew Resource Management (CRM)
INSERT INTO safety_reforms (
  reform_id, name, description, year_implemented, regulatory_body,
  estimated_lives_saved, category, adoption_timeline, note
) VALUES (
  'ref-crm-001',
  'Crew Resource Management (CRM)',
  'Mandatory training program emphasizing crew communication, hierarchical gradient reduction, assertive challenge protocols, and collaborative decision-making in the cockpit.',
  1981, 'ICAO', 2400, 'training',
  '[
    {"year": 1981, "region": "United States", "adoptionRate": 10},
    {"year": 1985, "region": "Europe", "adoptionRate": 45},
    {"year": 1990, "region": "Global", "adoptionRate": 80},
    {"year": 1995, "region": "Global", "adoptionRate": 98}
  ]'::JSONB,
  'Direct response to Tenerife disaster (1977). Evolved from Cockpit Resource Management to include all crew members.'
);

-- Standardized Phraseology
INSERT INTO safety_reforms (
  reform_id, name, description, year_implemented, regulatory_body,
  estimated_lives_saved, category, adoption_timeline
) VALUES (
  'ref-phrase-001',
  'Standardized Aviation Phraseology',
  'Mandatory use of standard ICAO phraseology for all ATC communications. Elimination of ambiguous terms like "OK" and non-standard phrases.',
  1980, 'ICAO', 1200, 'procedure',
  '[
    {"year": 1980, "region": "Global", "adoptionRate": 50},
    {"year": 1985, "region": "Global", "adoptionRate": 95}
  ]'::JSONB
);

-- English Language Proficiency
INSERT INTO safety_reforms (
  reform_id, name, description, year_implemented, regulatory_body,
  estimated_lives_saved, category, adoption_timeline
) VALUES (
  'ref-english-001',
  'English Language Proficiency Requirements',
  'Mandatory English proficiency testing for all pilots and air traffic controllers operating international routes. Minimum ICAO Level 4 required.',
  2008, 'ICAO', 800, 'training',
  '[
    {"year": 2008, "region": "Global", "adoptionRate": 60},
    {"year": 2011, "region": "Global", "adoptionRate": 95}
  ]'::JSONB
);

-- Two-Person Cockpit Rule
INSERT INTO safety_reforms (
  reform_id, name, description, year_implemented, regulatory_body,
  estimated_lives_saved, category, adoption_timeline
) VALUES (
  'ref-cockpit-002',
  'Two-Person Cockpit Rule',
  'Requirement that two authorized personnel be in cockpit at all times. If one pilot leaves, a cabin crew member must enter the cockpit.',
  2015, 'EASA/FAA', 150, 'procedure',
  '[
    {"year": 2015, "region": "Europe", "adoptionRate": 100},
    {"year": 2015, "region": "Canada", "adoptionRate": 100},
    {"year": 2016, "region": "Global", "adoptionRate": 85}
  ]'::JSONB
);

-- ============================================================================
-- COLLISION AVOIDANCE REFORMS
-- ============================================================================

-- TCAS (Traffic Collision Avoidance System)
INSERT INTO safety_reforms (
  reform_id, name, description, year_implemented, regulatory_body,
  estimated_lives_saved, category, adoption_timeline, note
) VALUES (
  'ref-tcas-001',
  'Traffic Collision Avoidance System (TCAS)',
  'Mandatory onboard collision avoidance system providing automated traffic advisories and resolution commands to prevent mid-air collisions.',
  1993, 'FAA', 3200, 'technology',
  '[
    {"year": 1993, "region": "United States", "adoptionRate": 100},
    {"year": 2000, "region": "Europe", "adoptionRate": 100},
    {"year": 2005, "region": "Global", "adoptionRate": 95}
  ]'::JSONB,
  'Triggered by multiple mid-air collisions including PSA 182 (1978) and Cerritos (1986). TCAS II provides vertical resolution advisories.'
);

-- EGPWS (Enhanced Ground Proximity Warning System)
INSERT INTO safety_reforms (
  reform_id, name, description, year_implemented, regulatory_body,
  estimated_lives_saved, category, adoption_timeline, note
) VALUES (
  'ref-egpws-001',
  'Enhanced Ground Proximity Warning System (EGPWS)',
  'Terrain awareness and warning system using GPS and terrain database to prevent Controlled Flight Into Terrain (CFIT) accidents. Provides earlier warning than basic GPWS.',
  1996, 'FAA', 1800, 'technology',
  '[
    {"year": 1996, "region": "United States", "adoptionRate": 80},
    {"year": 2000, "region": "Europe", "adoptionRate": 90},
    {"year": 2005, "region": "Global", "adoptionRate": 95}
  ]'::JSONB,
  'CFIT accidents dropped by 95% after EGPWS implementation. Basic GPWS preceded this in 1974.'
);

-- Terminal Control Areas Expansion
INSERT INTO safety_reforms (
  reform_id, name, description, year_implemented, regulatory_body,
  estimated_lives_saved, category
) VALUES (
  'ref-tca-001',
  'Terminal Control Areas (TCA) Expansion',
  'Extended controlled airspace around major airports with mandatory transponder requirements for all aircraft operating within terminal areas.',
  1980, 'FAA', 900, 'regulation'
);

-- ============================================================================
-- FIRE SAFETY REFORMS
-- ============================================================================

-- Flammable Insulation Replacement
INSERT INTO safety_reforms (
  reform_id, name, description, year_implemented, regulatory_body,
  estimated_lives_saved, category, note
) VALUES (
  'ref-insulation-001',
  'Flammable Insulation Replacement',
  'Mandatory removal and replacement of metallized Mylar (MPET) insulation with fire-resistant materials in all commercial aircraft.',
  2000, 'FAA/EASA', 350, 'regulation',
  'Direct response to Swissair 111 crash (1998). MPET insulation was found to propagate fire rapidly.'
);

-- Enhanced Fire Detection & Suppression
INSERT INTO safety_reforms (
  reform_id, name, description, year_implemented, regulatory_body,
  estimated_lives_saved, category
) VALUES (
  'ref-fire-001',
  'Enhanced Fire Detection & Suppression',
  'Smoke detection systems in inaccessible areas, fire suppression in cargo compartments, and improved fire-resistant materials in cabin interiors.',
  2001, 'FAA', 400, 'technology'
);

-- Lavatory Smoke Detectors
INSERT INTO safety_reforms (
  reform_id, name, description, year_implemented, regulatory_body,
  estimated_lives_saved, category
) VALUES (
  'ref-smoke-001',
  'Lavatory Smoke Detectors & Fire Extinguishers',
  'Mandatory smoke detectors in all aircraft lavatories with automatic fire extinguishers in waste bins.',
  1985, 'FAA', 200, 'technology'
);

-- ============================================================================
-- SECURITY REFORMS
-- ============================================================================

-- Reinforced Cockpit Doors
INSERT INTO safety_reforms (
  reform_id, name, description, year_implemented, regulatory_body,
  estimated_lives_saved, category, adoption_timeline, note
) VALUES (
  'ref-cockpit-001',
  'Reinforced Cockpit Doors',
  'Mandatory bulletproof, forced-entry resistant cockpit doors on all commercial aircraft. Doors must remain locked during flight.',
  2003, 'ICAO/FAA', 2000, 'technology',
  '[
    {"year": 2003, "region": "United States", "adoptionRate": 100},
    {"year": 2003, "region": "Europe", "adoptionRate": 95},
    {"year": 2005, "region": "Global", "adoptionRate": 98}
  ]'::JSONB,
  'Direct response to September 11, 2001 attacks.'
);

-- Enhanced Passenger Screening
INSERT INTO safety_reforms (
  reform_id, name, description, year_implemented, regulatory_body,
  estimated_lives_saved, category
) VALUES (
  'ref-security-001',
  'Enhanced Passenger & Baggage Screening',
  'Creation of TSA, enhanced passenger screening procedures, checked baggage screening, and prohibited items list expansion.',
  2001, 'US Government/ICAO', 1500, 'procedure'
);

-- Federal Flight Deck Officer Program
INSERT INTO safety_reforms (
  reform_id, name, description, year_implemented, regulatory_body,
  estimated_lives_saved, category
) VALUES (
  'ref-ffdo-001',
  'Federal Flight Deck Officer Program',
  'Armed pilots program allowing trained volunteer commercial pilots to carry firearms for cockpit defense.',
  2002, 'TSA', 200, 'procedure'
);

-- ============================================================================
-- MAINTENANCE & INSPECTION REFORMS
-- ============================================================================

-- Enhanced Repair Documentation
INSERT INTO safety_reforms (
  reform_id, name, description, year_implemented, regulatory_body,
  estimated_lives_saved, category, note
) VALUES (
  'ref-repair-001',
  'Enhanced Repair Documentation & Inspection',
  'Mandatory detailed photo documentation and engineering verification for all structural repairs. Lifetime tracking of major repairs.',
  1986, 'ICAO', 600, 'procedure',
  'Response to Japan Airlines 123 (1985) where improper repair led to catastrophic failure 7 years later.'
);

-- Aging Aircraft Program
INSERT INTO safety_reforms (
  reform_id, name, description, year_implemented, regulatory_body,
  estimated_lives_saved, category
) VALUES (
  'ref-fatigue-001',
  'Aging Aircraft Program',
  'Mandatory enhanced inspections for aircraft over certain flight cycles or years of service. Includes corrosion prevention and structural integrity programs.',
  1988, 'FAA', 850, 'regulation'
);

-- Enhanced Engine Disk Inspections
INSERT INTO safety_reforms (
  reform_id, name, description, year_implemented, regulatory_body,
  estimated_lives_saved, category, note
) VALUES (
  'ref-inspection-002',
  'Enhanced Engine Disk Inspections',
  'Mandatory ultrasonic and eddy current inspections for critical rotating engine parts to detect microscopic fatigue cracks.',
  1990, 'FAA', 450, 'regulation',
  'Response to United 232 (1989) where undetected fatigue crack caused catastrophic engine failure.'
);

-- ============================================================================
-- FUEL SYSTEM REFORMS
-- ============================================================================

-- Fuel Tank Inerting Systems
INSERT INTO safety_reforms (
  reform_id, name, description, year_implemented, regulatory_body,
  estimated_lives_saved, category, note
) VALUES (
  'ref-fuel-001',
  'Fuel Tank Inerting Systems',
  'Mandatory nitrogen-generating systems to reduce oxygen in fuel tanks below combustible levels, preventing explosions from fuel vapors.',
  2008, 'FAA', 400, 'technology',
  'Response to TWA 800 (1996) center fuel tank explosion.'
);

-- ============================================================================
-- TRAINING REFORMS
-- ============================================================================

-- Upset Prevention & Recovery Training (UPRT)
INSERT INTO safety_reforms (
  reform_id, name, description, year_implemented, regulatory_body,
  estimated_lives_saved, category, note
) VALUES (
  'ref-upset-001',
  'Upset Prevention & Recovery Training (UPRT)',
  'Mandatory training for stall recognition and recovery at high altitude, including startle factor management and automation dependency awareness.',
  2013, 'ICAO', 500, 'training',
  'Direct response to Air France 447 (2009) where crew failed to recover from high-altitude stall.'
);

-- Automation Management Training
INSERT INTO safety_reforms (
  reform_id, name, description, year_implemented, regulatory_body,
  estimated_lives_saved, category
) VALUES (
  'ref-automation-001',
  'Automation Management Training',
  'Mandatory training on human-automation interaction, mode awareness, and recovery from unusual attitudes when automation fails.',
  1996, 'ICAO', 700, 'training'
);

-- Pilot Mental Health Screening
INSERT INTO safety_reforms (
  reform_id, name, description, year_implemented, regulatory_body,
  estimated_lives_saved, category, note
) VALUES (
  'ref-mental-001',
  'Enhanced Pilot Mental Health Screening',
  'Regular psychological assessments, peer support programs, and confidential reporting systems for mental health issues without career penalty.',
  2016, 'ICAO', 300, 'procedure',
  'Response to Germanwings 9525 (2015) pilot suicide.'
);

-- ============================================================================
-- TRACKING & RECOVERY REFORMS
-- ============================================================================

-- Global Tracking (GADSS)
INSERT INTO safety_reforms (
  reform_id, name, description, year_implemented, regulatory_body,
  estimated_lives_saved, category, adoption_timeline, note
) VALUES (
  'ref-tracking-001',
  'Global Aeronautical Distress & Safety System (GADSS)',
  'Mandatory real-time aircraft tracking every 15 minutes (1 minute in distress). Autonomous distress tracking that activates during abnormal flight conditions.',
  2018, 'ICAO', 300, 'technology',
  '[
    {"year": 2018, "region": "Global", "adoptionRate": 40},
    {"year": 2021, "region": "Global", "adoptionRate": 75},
    {"year": 2025, "region": "Global", "adoptionRate": 90}
  ]'::JSONB,
  'Response to MH370 disappearance (2014).'
);

-- Extended Underwater Locator Beacon
INSERT INTO safety_reforms (
  reform_id, name, description, year_implemented, regulatory_body,
  estimated_lives_saved, category, note
) VALUES (
  'ref-recorder-001',
  'Extended Underwater Locator Beacon Duration',
  'Flight recorder underwater locator beacons extended from 30 to 90 days minimum. Recorders required to record 25 hours of cockpit audio (up from 2 hours).',
  2018, 'ICAO', 0, 'technology',
  'Aids recovery and investigation, not prevention directly.'
);

-- ============================================================================
-- DESIGN & CERTIFICATION REFORMS
-- ============================================================================

-- MCAS System Redesign
INSERT INTO safety_reforms (
  reform_id, name, description, year_implemented, regulatory_body,
  estimated_lives_saved, category, note
) VALUES (
  'ref-mcas-001',
  'MCAS System Redesign & Certification Reform',
  'MCAS redesigned to use dual AOA sensor inputs, limit authority, and single activation per event. Boeing certification process reformed with enhanced FAA oversight.',
  2020, 'FAA', 346, 'technology',
  'Direct response to Lion Air 610 (2018) and Ethiopian 302 (2019) 737 MAX crashes.'
);

-- Hydraulic System Redundancy
INSERT INTO safety_reforms (
  reform_id, name, description, year_implemented, regulatory_body,
  estimated_lives_saved, category, note
) VALUES (
  'ref-hydraulic-001',
  'Hydraulic System Redundancy',
  'Requirement for hydraulic fuses and physical separation of critical systems to prevent single-point failures from disabling all flight controls.',
  1992, 'FAA', 300, 'technology',
  'Response to United 232 (1989) where all three hydraulic systems were lost.'
);

-- Pitot Tube Ice Protection
INSERT INTO safety_reforms (
  reform_id, name, description, year_implemented, regulatory_body,
  estimated_lives_saved, category
) VALUES (
  'ref-pitot-001',
  'Pitot Tube Ice Protection Standards',
  'Enhanced pitot tube design requirements for severe icing conditions and improved unreliable airspeed procedures.',
  2011, 'EASA', 200, 'technology'
);

-- ============================================================================
-- CONFLICT ZONE REFORMS
-- ============================================================================

-- Conflict Zone Protocols
INSERT INTO safety_reforms (
  reform_id, name, description, year_implemented, regulatory_body,
  estimated_lives_saved, category, note
) VALUES (
  'ref-conflict-001',
  'Conflict Zone Protocols & Risk Assessment',
  'Mandatory risk assessments and NOTAMs for airspace over or near conflict zones. Airlines required to perform security risk assessments for all routes.',
  1989, 'ICAO', 500, 'regulation',
  'Triggered by Iran Air 655 shootdown (1988) and later reinforced by MH17 (2014).'
);

-- ============================================================================
-- LINK REFORMS TO ACCIDENTS
-- ============================================================================

-- Link accidents to their triggering reforms
INSERT INTO accident_reforms (accident_id, reform_id, causal_relationship) VALUES
  -- Tenerife (1977) → CRM, Phraseology
  ('acc-1977-001', 'ref-crm-001', 'direct'),
  ('acc-1977-001', 'ref-phrase-001', 'direct'),
  
  -- PSA 182 (1978) → TCAS, TCA
  ('acc-1978-001', 'ref-tcas-001', 'direct'),
  ('acc-1978-001', 'ref-tca-001', 'contributing'),
  
  -- JAL 123 (1985) → Repair documentation, Aging Aircraft
  ('acc-1985-001', 'ref-repair-001', 'direct'),
  ('acc-1985-001', 'ref-fatigue-001', 'contributing'),
  
  -- British Airtours (1985) → Fire safety, Smoke detectors
  ('acc-1985-002', 'ref-smoke-001', 'direct'),
  ('acc-1985-002', 'ref-fire-001', 'contributing'),
  
  -- Cerritos (1986) → TCAS (accelerated)
  ('acc-1986-001', 'ref-tcas-001', 'direct'),
  
  -- Iran Air 655 (1988) → Conflict zone protocols
  ('acc-1988-001', 'ref-conflict-001', 'direct'),
  
  -- United 232 (1989) → Engine inspections, Hydraulic redundancy
  ('acc-1989-001', 'ref-inspection-002', 'direct'),
  ('acc-1989-001', 'ref-hydraulic-001', 'direct'),
  
  -- China Airlines 140 (1994) → Automation training
  ('acc-1994-001', 'ref-automation-001', 'direct'),
  
  -- TWA 800 (1996) → Fuel tank inerting
  ('acc-1996-002', 'ref-fuel-001', 'direct'),
  
  -- Charkhi Dadri (1996) → TCAS, English proficiency
  ('acc-1996-003', 'ref-tcas-001', 'direct'),
  ('acc-1996-003', 'ref-english-001', 'contributing'),
  
  -- Swissair 111 (1998) → Insulation, Fire detection
  ('acc-1998-001', 'ref-insulation-001', 'direct'),
  ('acc-1998-001', 'ref-fire-001', 'direct'),
  
  -- 9/11 (2001) → Cockpit doors, Security
  ('acc-2001-001', 'ref-cockpit-001', 'direct'),
  ('acc-2001-001', 'ref-security-001', 'direct'),
  ('acc-2001-001', 'ref-ffdo-001', 'contributing'),
  
  -- Air France 447 (2009) → UPRT, Pitot tubes
  ('acc-2009-001', 'ref-upset-001', 'direct'),
  ('acc-2009-001', 'ref-pitot-001', 'direct'),
  
  -- MH370 (2014) → Global tracking, Locator beacon
  ('acc-2014-001', 'ref-tracking-001', 'direct'),
  ('acc-2014-001', 'ref-recorder-001', 'contributing'),
  
  -- Germanwings (2015) → Cockpit rule, Mental health
  ('acc-2015-001', 'ref-cockpit-002', 'direct'),
  ('acc-2015-001', 'ref-mental-001', 'direct'),
  
  -- Lion Air 610 (2018) → MCAS redesign
  ('acc-2018-001', 'ref-mcas-001', 'direct'),
  
  -- Ethiopian 302 (2019) → MCAS redesign (confirmed)
  ('acc-2019-001', 'ref-mcas-001', 'direct');

-- ============================================================================
-- VERIFY SEED DATA
-- ============================================================================

DO $$
DECLARE
  reform_count INTEGER;
  link_count INTEGER;
BEGIN
  SELECT COUNT(*) INTO reform_count FROM safety_reforms;
  SELECT COUNT(*) INTO link_count FROM accident_reforms;
  RAISE NOTICE 'Seed data inserted: % reforms, % accident-reform links', reform_count, link_count;
END $$;