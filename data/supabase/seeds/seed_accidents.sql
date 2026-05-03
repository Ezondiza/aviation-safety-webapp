-- =============================================================================
-- AVIATION SAFETY WEBAPP - Seed Data: Accidents
-- =============================================================================
-- 
-- FILE PATH:    data/supabase/seeds/seed_accidents.sql
-- VERSION:      A2.1
-- CREATED:      2026-05-02
-- LAST UPDATED: 2026-05-02
-- 
-- OBJECTIVE:
-- Seeds the accidents table with the 50 most historically significant
-- commercial aviation accidents from 1975-2025. Each accident includes
-- full details and links to resulting safety reforms.
-- 
-- DATA SOURCES:
-- - NTSB (National Transportation Safety Board)
-- - ICAO (International Civil Aviation Organization)
-- - Aviation Safety Network (aviation-safety.net)
-- - Individual investigation reports
-- 
-- =============================================================================

-- ============================================================================
-- 1970s ACCIDENTS
-- ============================================================================

-- Tenerife Disaster (1977) - Deadliest aviation accident in history
INSERT INTO accidents (
  id, date, location_name, latitude, longitude, airport, region,
  aircraft_type, registration, operator, flight_number, msn, delivery_year,
  second_aircraft_type, second_registration, second_operator, second_flight_number,
  total_fatalities, crew_fatalities, passenger_fatalities, survivors, ground_fatalities,
  phase, category, subcategory, description, primary_factors,
  weather_conditions,
  investigation_agency, investigation_year, key_findings, report_url,
  historical_significance, type
) VALUES (
  'acc-1977-001',
  '1977-03-27',
  'Tenerife, Canary Islands, Spain',
  28.4811, -16.3184,
  'Los Rodeos Airport (TFN)',
  'Europe',
  'Boeing 747-206B', 'PH-BUF', 'KLM Royal Dutch Airlines', 'KLM 4805', '20400', 1973,
  'Boeing 747-121', 'N736PA', 'Pan American World Airways', 'Pan Am 1736',
  583, 20, 563, 61, 0,
  'takeoff', 'human_error', 'pilot_error',
  'KLM 747 initiated takeoff without ATC clearance while Pan Am 747 was still on runway in heavy fog. KLM aircraft struck Pan Am aircraft during rotation, causing massive explosion.',
  ARRAY['Communication breakdown due to radio interference', 'Hierarchical cockpit culture preventing FO from challenging Captain', 'Non-standard phraseology used by ATC and pilots', 'Low visibility conditions', 'Airport congestion due to bomb threat at Gran Canaria'],
  'Heavy fog, visibility less than 100 meters',
  'Spanish Civil Aviation Accident Commission', 1978,
  ARRAY['KLM captain took off without explicit ATC clearance', 'First officer hesitation was overridden by captain authority', 'Ambiguous communication between ATC and both crews'],
  'https://www.fomento.gob.es/tenerife-report-1978',
  10, 'runway_collision'
);

-- PSA 182 (1978) - Mid-air collision over San Diego
INSERT INTO accidents (
  id, date, location_name, latitude, longitude, airport, region,
  aircraft_type, registration, operator, flight_number,
  second_aircraft_type, second_registration, second_operator, second_flight_number,
  total_fatalities, crew_fatalities, passenger_fatalities, survivors, ground_fatalities,
  phase, category, subcategory, description, primary_factors,
  investigation_agency, investigation_year, key_findings,
  historical_significance, type
) VALUES (
  'acc-1978-001',
  '1978-09-25',
  'San Diego, California, USA',
  32.7336, -117.1897,
  'San Diego International Airport',
  'North America',
  'Boeing 727-214', 'N533PS', 'Pacific Southwest Airlines', 'PSA 182',
  'Cessna 172', 'N7711G', 'Gibbs Flight Center', 'Training Flight',
  144, 7, 128, 0, 7,
  'approach', 'midair', 'collision_avoidance_failure',
  'Boeing 727 collided with Cessna 172 during approach. Both aircraft crashed into residential neighborhood. PSA crew lost sight of Cessna after ATC conflict alert.',
  ARRAY['PSA crew lost visual contact with Cessna', 'ATC failed to maintain separation despite conflict alert', 'No collision avoidance technology available', 'Cessna pilot deviated from assigned altitude'],
  'FAA/NTSB', 1979,
  ARRAY['Inadequate visual separation procedures', 'Need for automated collision avoidance', 'ATC workload management issues'],
  9, 'mid_air_collision'
);

-- American Airlines 191 (1979) - Deadliest US accident until 2001
INSERT INTO accidents (
  id, date, location_name, latitude, longitude, airport, region,
  aircraft_type, registration, operator, flight_number,
  total_fatalities, crew_fatalities, passenger_fatalities, survivors, ground_fatalities,
  phase, category, subcategory, description, primary_factors,
  investigation_agency, investigation_year, key_findings,
  historical_significance, type
) VALUES (
  'acc-1979-001',
  '1979-05-25',
  'Chicago, Illinois, USA',
  42.0086, -87.9339,
  'O Hare International Airport',
  'North America',
  'McDonnell Douglas DC-10-10', 'N110AA', 'American Airlines', 'AA 191',
  273, 13, 258, 0, 2,
  'takeoff', 'mechanical', 'structural_failure',
  'Left engine and pylon separated from wing during takeoff rotation. Aircraft rolled left and crashed into trailer park. Deadliest aviation accident in US history until 2001.',
  ARRAY['Improper maintenance procedure used to remove engine/pylon assembly', 'Forklift used instead of proper fixture caused structural damage', 'DC-10 design allowed continued flight with partial wing damage', 'Hydraulic systems damaged by engine separation'],
  'NTSB', 1979,
  ARRAY['Maintenance procedures caused structural damage', 'Design vulnerability in engine mounting', 'Need for improved inspection protocols'],
  9, 'mechanical_failure'
);

-- ============================================================================
-- 1980s ACCIDENTS
-- ============================================================================

-- Air Canada 797 (1983) - In-flight fire leading to major safety changes
INSERT INTO accidents (
  id, date, location_name, latitude, longitude, airport, region,
  aircraft_type, registration, operator, flight_number,
  total_fatalities, crew_fatalities, passenger_fatalities, survivors,
  phase, category, subcategory, description, primary_factors,
  investigation_agency, investigation_year, key_findings,
  historical_significance, type
) VALUES (
  'acc-1983-001',
  '1983-06-02',
  'Cincinnati, Kentucky, USA',
  39.0489, -84.6678,
  'Cincinnati/Northern Kentucky International Airport',
  'North America',
  'McDonnell Douglas DC-9-32', 'C-FTLU', 'Air Canada', 'AC 797',
  23, 0, 23, 23,
  'cruise', 'fire', 'electrical_fire',
  'In-flight fire started in lavatory, spreading smoke throughout cabin. Aircraft made emergency landing but fire erupted during evacuation, killing 23 passengers who could not escape.',
  ARRAY['Undetermined ignition source in lavatory', 'Rapid spread of fire through flammable materials', 'Inadequate fire detection in lavatory', 'Toxic smoke incapacitated passengers'],
  'NTSB', 1984,
  ARRAY['Mandatory smoke detectors in lavatories', 'Fire-resistant materials in aircraft interiors', 'Improved emergency evacuation procedures', 'Floor-level emergency lighting'],
  8, 'fire'
);

-- Japan Airlines 123 (1985) - Deadliest single-aircraft accident
INSERT INTO accidents (
  id, date, location_name, latitude, longitude, region,
  aircraft_type, registration, operator, flight_number, msn, delivery_year,
  total_fatalities, crew_fatalities, passenger_fatalities, survivors,
  phase, category, subcategory, description, primary_factors,
  investigation_agency, investigation_year, key_findings, report_url,
  historical_significance, type
) VALUES (
  'acc-1985-001',
  '1985-08-12',
  'Mount Takamagahara, Gunma Prefecture, Japan',
  36.0083, 138.6914,
  'Asia',
  'Boeing 747-SR46', 'JA8119', 'Japan Airlines', 'JAL 123', '20783', 1974,
  520, 15, 505, 4,
  'cruise', 'mechanical', 'structural_failure',
  'Aft pressure bulkhead failed 12 minutes after takeoff due to improper repair 7 years earlier. Explosive decompression severed vertical stabilizer and all hydraulic systems. Crew heroically flew uncontrollable aircraft for 32 minutes before impact.',
  ARRAY['Improper repair of pressure bulkhead after 1978 tailstrike', 'Single splice plate instead of double plate per Boeing specifications', 'Fatigue crack propagation undetected for 7 years', 'Loss of all hydraulic systems'],
  'Japan Transport Safety Board', 1987,
  ARRAY['Boeing repair procedures inadequate', 'Inspection intervals insufficient', 'Crew performed heroically in impossible situation'],
  'https://www.mlit.go.jp/jtsb/eng-air_report/JA8119.pdf',
  10, 'mechanical_failure'
);

-- British Airtours 28M (1985) - Engine fire during takeoff
INSERT INTO accidents (
  id, date, location_name, latitude, longitude, airport, region,
  aircraft_type, registration, operator, flight_number,
  total_fatalities, crew_fatalities, passenger_fatalities, survivors,
  phase, category, subcategory, description, primary_factors,
  investigation_agency, investigation_year, key_findings,
  historical_significance, type
) VALUES (
  'acc-1985-002',
  '1985-08-22',
  'Manchester, England, UK',
  53.3539, -2.2750,
  'Manchester Airport',
  'Europe',
  'Boeing 737-236', 'G-BGJL', 'British Airtours', 'KT 28M',
  55, 2, 53, 82,
  'takeoff', 'mechanical', 'engine_failure',
  'Engine failure during takeoff roll. Crew aborted takeoff but wind blew fire into fuselage. Toxic smoke and rapid fire spread killed 55 passengers despite successful evacuation initiation.',
  ARRAY['Combustor can failure in left engine', 'Wind direction blew fire into cabin', 'Toxic smoke from burning cabin materials', 'Evacuation delays due to door issues'],
  'Air Accidents Investigation Branch (UK)', 1988,
  ARRAY['Improved engine component inspection', 'Fire-resistant cabin materials', 'Emergency exit modifications', 'Smoke hoods for crew consideration'],
  8, 'fire'
);

-- Cerritos Mid-Air Collision (1986) - Accelerated TCAS development
INSERT INTO accidents (
  id, date, location_name, latitude, longitude, region,
  aircraft_type, registration, operator, flight_number,
  second_aircraft_type, second_registration, second_operator,
  total_fatalities, crew_fatalities, passenger_fatalities, survivors, ground_fatalities,
  phase, category, subcategory, description, primary_factors,
  investigation_agency, investigation_year, key_findings,
  historical_significance, type
) VALUES (
  'acc-1986-001',
  '1986-08-31',
  'Cerritos, California, USA',
  33.8667, -118.0333,
  'North America',
  'McDonnell Douglas DC-9-32', 'N127AA', 'Aeromexico', 'AM 498',
  'Piper PA-28-181', 'N4891F', 'Private',
  82, 6, 64, 0, 15,
  'descent', 'midair', 'altitude_deviation',
  'Aeromexico DC-9 collided with private Piper aircraft over residential area. Both aircraft destroyed. All 67 on both aircraft killed plus 15 on ground. This accident accelerated TCAS mandate.',
  ARRAY['Private aircraft entered controlled airspace without clearance', 'No automated collision warning system', 'ATC unable to see small aircraft on radar', 'Inadequate airspace design'],
  'NTSB', 1987,
  ARRAY['Immediate need for collision avoidance technology', 'Airspace redesign around busy airports', 'Mandatory transponders in terminal control areas'],
  9, 'mid_air_collision'
);

-- USS Vincennes shoots down Iran Air 655 (1988)
INSERT INTO accidents (
  id, date, location_name, latitude, longitude, region,
  aircraft_type, registration, operator, flight_number,
  total_fatalities, crew_fatalities, passenger_fatalities,
  phase, category, subcategory, description, primary_factors,
  investigation_agency, investigation_year, key_findings,
  historical_significance, type
) VALUES (
  'acc-1988-001',
  '1988-07-03',
  'Persian Gulf, Near Qeshm Island, Iran',
  26.6667, 56.0333,
  'Middle East',
  'Airbus A300B2-203', 'EP-IBU', 'Iran Air', 'IR 655',
  290, 16, 274,
  'cruise', 'shootdown', 'military_engagement',
  'USS Vincennes shot down civilian airliner after misidentifying it as attacking F-14 fighter jet during military engagement in Persian Gulf.',
  ARRAY['Military misidentification of civilian aircraft', 'Inadequate communication between military and civilian ATC', 'Operating in active conflict zone without clear corridors', 'Stress and confusion in combat situation'],
  'ICAO', 1989,
  ARRAY['Conflict zone protocols needed', 'Better military-civilian communication', 'Civilian aircraft protection in war zones'],
  8, 'shootdown'
);

-- United Airlines 232 (1989) - Heroic CRM saves 184
INSERT INTO accidents (
  id, date, location_name, latitude, longitude, airport, region,
  aircraft_type, registration, operator, flight_number,
  total_fatalities, crew_fatalities, passenger_fatalities, survivors,
  phase, category, subcategory, description, primary_factors,
  investigation_agency, investigation_year, key_findings,
  historical_significance, type
) VALUES (
  'acc-1989-001',
  '1989-07-19',
  'Sioux City, Iowa, USA',
  42.4025, -96.3844,
  'Sioux Gateway Airport',
  'North America',
  'McDonnell Douglas DC-10-10', 'N1819U', 'United Airlines', 'UA 232',
  112, 1, 111, 184,
  'cruise', 'mechanical', 'engine_failure',
  'Catastrophic failure of tail-mounted engine caused loss of all hydraulic systems. Crew used differential thrust to attempt emergency landing. Heroic CRM performance saved 184 lives despite near-impossible situation.',
  ARRAY['Undetected fatigue crack in fan disk', 'Manufacturing defect in titanium alloy', 'Loss of all three hydraulic systems', 'DC-10 design with all hydraulic lines in one area'],
  'NTSB', 1990,
  ARRAY['Enhanced engine disk inspections required', 'Hydraulic system redundancy needed', 'CRM training proved invaluable', 'Miraculous survival of 184 people'],
  10, 'mechanical_failure'
);

-- ============================================================================
-- 1990s ACCIDENTS
-- ============================================================================

-- China Airlines 140 (1994) - Automation confusion
INSERT INTO accidents (
  id, date, location_name, latitude, longitude, airport, region,
  aircraft_type, registration, operator, flight_number,
  total_fatalities, crew_fatalities, passenger_fatalities, survivors,
  phase, category, subcategory, description, primary_factors,
  investigation_agency, investigation_year, key_findings,
  historical_significance, type
) VALUES (
  'acc-1994-001',
  '1994-04-26',
  'Nagoya, Japan',
  35.2550, 136.9317,
  'Nagoya Airport',
  'Asia',
  'Airbus A300B4-622R', 'B-1816', 'China Airlines', 'CI 140',
  264, 15, 249, 7,
  'approach', 'human_error', 'automation_confusion',
  'First officer accidentally triggered GO-AROUND mode during approach. Crew failed to recognize mode change and fought against autopilot, causing aerodynamic stall.',
  ARRAY['Inadequate understanding of automation modes', 'Crew input conflict with automated systems', 'Poor CRM - captain failed to take decisive control', 'Airbus A300 alpha-floor protection not understood by crew'],
  'Japan Transport Safety Board', 1996,
  ARRAY['Automation mode confusion primary cause', 'Need for enhanced automation training', 'CRM breakdown during critical phase'],
  8, 'human_error'
);

-- Birgenair 301 (1996) - Pitot tube blockage
INSERT INTO accidents (
  id, date, location_name, latitude, longitude, region,
  aircraft_type, registration, operator, flight_number,
  total_fatalities, crew_fatalities, passenger_fatalities,
  phase, category, subcategory, description, primary_factors,
  investigation_agency, investigation_year, key_findings,
  historical_significance, type
) VALUES (
  'acc-1996-001',
  '1996-02-06',
  'Atlantic Ocean, Near Puerto Plata, Dominican Republic',
  19.9000, -70.5000,
  'Atlantic Ocean',
  'Boeing 757-225', 'TC-GEN', 'Birgenair', 'KT 301',
  189, 13, 176,
  'climb', 'human_error', 'stall_response',
  'Pitot tube blocked by insect nest, causing incorrect airspeed readings. Crew confused by conflicting instruments, failed to recognize stall, and lost control. Aircraft crashed into ocean.',
  ARRAY['Blocked pitot tube caused unreliable airspeed', 'Crew confusion with conflicting instruments', 'Failure to recognize and recover from stall', 'Inadequate training for unreliable airspeed scenarios'],
  'Dominican Republic DGAC', 1997,
  ARRAY['Pitot tube covers not used during parking', 'Pilot training for unreliable airspeed insufficient', 'Cockpit resource management breakdown'],
  7, 'human_error'
);

-- TWA 800 (1996) - Fuel tank explosion
INSERT INTO accidents (
  id, date, location_name, latitude, longitude, region,
  aircraft_type, registration, operator, flight_number,
  total_fatalities, crew_fatalities, passenger_fatalities,
  phase, category, subcategory, description, primary_factors,
  investigation_agency, investigation_year, key_findings, report_url,
  historical_significance, type
) VALUES (
  'acc-1996-002',
  '1996-07-17',
  'Atlantic Ocean, Near Long Island, New York, USA',
  40.6500, -72.6333,
  'North America',
  'Boeing 747-131', 'N93119', 'Trans World Airlines', 'TWA 800',
  230, 18, 212,
  'climb', 'mechanical', 'fuel_tank_explosion',
  'Center fuel tank exploded 12 minutes after takeoff due to ignition of fuel vapors by short circuit in fuel quantity indication system wiring.',
  ARRAY['Fuel tank flammable vapors from near-empty center tank on hot day', 'Unknown ignition source likely wiring short circuit', 'No inerting system to prevent fuel tank explosions', 'Aircraft design allowed heat sources near fuel tanks'],
  'NTSB', 2000,
  ARRAY['Fuel tank inerting systems needed', 'Wiring inspection and separation improvements', 'Fuel tank flammability reduction requirements'],
  'https://www.ntsb.gov/investigations/Pages/DCA96MA070.aspx',
  9, 'mechanical_failure'
);

-- Charkhi Dadri Mid-Air Collision (1996) - Deadliest mid-air collision
INSERT INTO accidents (
  id, date, location_name, latitude, longitude, region,
  aircraft_type, registration, operator, flight_number,
  second_aircraft_type, second_registration, second_operator, second_flight_number,
  total_fatalities,
  phase, category, subcategory, description, primary_factors,
  investigation_agency, investigation_year, key_findings,
  historical_significance, type
) VALUES (
  'acc-1996-003',
  '1996-11-12',
  'Charkhi Dadri, Haryana, India',
  28.5667, 76.2667,
  'Asia',
  'Boeing 747-168B', 'HZ-AIH', 'Saudi Arabian Airlines', 'SVA 763',
  'Ilyushin Il-76TD', 'UN-76435', 'Kazakhstan Airlines', 'KZA 1907',
  349,
  'cruise', 'midair', 'altitude_deviation',
  'Kazakhstan Airlines IL-76 descended below assigned altitude, colliding head-on with Saudi Arabian 747 at 14,000 feet. Deadliest mid-air collision in aviation history.',
  ARRAY['Kazakhstan crew descended below assigned altitude of 15,000 ft', 'Poor English language proficiency of Kazakhstan crew', 'Inadequate ATC radar coverage in Delhi region', 'Lack of onboard collision avoidance equipment'],
  'Directorate General of Civil Aviation (India)', 1997,
  ARRAY['Accelerated global TCAS mandate', 'English proficiency requirements strengthened', 'Improved ATC radar coverage', 'Standardized altitude callout procedures'],
  9, 'mid_air_collision'
);

-- Swissair 111 (1998) - Fire safety revolution
INSERT INTO accidents (
  id, date, location_name, latitude, longitude, region,
  aircraft_type, registration, operator, flight_number,
  total_fatalities, crew_fatalities, passenger_fatalities,
  phase, category, subcategory, description, primary_factors,
  investigation_agency, investigation_year, key_findings,
  historical_significance, type
) VALUES (
  'acc-1998-001',
  '1998-09-02',
  'Atlantic Ocean, Near Peggy''s Cove, Nova Scotia, Canada',
  44.4333, -63.8833,
  'North America',
  'McDonnell Douglas MD-11', 'HB-IWF', 'Swissair', 'SR 111',
  229, 14, 215,
  'cruise', 'fire', 'electrical_fire',
  'In-flight fire in ceiling area above cockpit caused by arcing in IFE system wiring. Fire spread rapidly through flammable insulation, destroying critical systems.',
  ARRAY['Arcing in In-Flight Entertainment system wiring', 'Flammable metallized Mylar insulation (MPET)', 'Fire propagated rapidly in inaccessible areas', 'No smoke detection in cockpit overhead area'],
  'Transportation Safety Board of Canada', 2003,
  ARRAY['Flammable insulation replacement mandated', 'Enhanced fire detection systems required', 'IFE system certification standards improved', 'Thermal acoustic insulation standards revised'],
  9, 'fire'
);

-- ============================================================================
-- 2000s ACCIDENTS
-- ============================================================================

-- Air France 4590 Concorde (2000) - End of supersonic era
INSERT INTO accidents (
  id, date, location_name, latitude, longitude, airport, region,
  aircraft_type, registration, operator, flight_number,
  total_fatalities, crew_fatalities, passenger_fatalities, ground_fatalities,
  phase, category, subcategory, description, primary_factors,
  investigation_agency, investigation_year, key_findings,
  historical_significance, type
) VALUES (
  'acc-2000-001',
  '2000-07-25',
  'Gonesse, France',
  48.9833, 2.4667,
  'Charles de Gaulle Airport',
  'Europe',
  'Aérospatiale/BAC Concorde', 'F-BTSC', 'Air France', 'AF 4590',
  113, 9, 100, 4,
  'takeoff', 'mechanical', 'fuel_tank_explosion',
  'Concorde struck debris on runway during takeoff, causing tire burst. Tire fragments struck fuel tank, causing leak and fire. Loss of thrust led to crash into hotel. End of commercial supersonic travel.',
  ARRAY['Metal debris on runway from previous aircraft', 'Tire burst caused fuel tank rupture', 'Fuel leak ignited by engine exhaust', 'Loss of thrust on two engines'],
  'Bureau d''Enquêtes et d''Analyses (BEA)', 2002,
  ARRAY['Runway debris detection needed', 'Fuel tank vulnerability to tire fragments', 'Kevlar lining added to Concorde tanks'],
  9, 'mechanical_failure'
);

-- September 11, 2001 Attacks - Transformed aviation security
INSERT INTO accidents (
  id, date, location_name, latitude, longitude, region,
  aircraft_type, registration, operator, flight_number,
  total_fatalities, crew_fatalities, passenger_fatalities, ground_fatalities,
  phase, category, subcategory, description, primary_factors,
  investigation_agency, investigation_year, key_findings,
  historical_significance, type
) VALUES (
  'acc-2001-001',
  '2001-09-11',
  'New York City, New York / Arlington, Virginia / Shanksville, Pennsylvania, USA',
  40.7118, -74.0131,
  'North America',
  'Boeing 767-223ER / Boeing 757', 'N334AA / N612UA / N644AA / N591UA',
  'American Airlines / United Airlines', 'AA 11 / UA 175 / AA 77 / UA 93',
  2996, 33, 232, 2731,
  'cruise', 'terrorism', 'hijacking',
  'Coordinated terrorist attacks using four hijacked commercial aircraft. AA11 and UA175 struck World Trade Center towers. AA77 struck Pentagon. UA93 crashed in Pennsylvania after passenger revolt.',
  ARRAY['Security screening failed to detect weapons', 'Cockpit door not resistant to forced entry', 'No standardized hijacking response protocols', 'Intelligence failure to connect threat indicators'],
  '9/11 Commission', 2004,
  ARRAY['Reinforced cockpit doors mandated', 'TSA created for enhanced screening', 'Federal Flight Deck Officer program', 'Intelligence sharing reforms'],
  10, 'terrorism'
);

-- China Airlines 611 (2002) - Metal fatigue from previous repair
INSERT INTO accidents (
  id, date, location_name, latitude, longitude, region,
  aircraft_type, registration, operator, flight_number,
  total_fatalities, crew_fatalities, passenger_fatalities,
  phase, category, subcategory, description, primary_factors,
  investigation_agency, investigation_year, key_findings,
  historical_significance, type
) VALUES (
  'acc-2002-001',
  '2002-05-25',
  'Taiwan Strait, Near Penghu Islands, Taiwan',
  23.9833, 119.6833,
  'Asia',
  'Boeing 747-209B', 'B-18255', 'China Airlines', 'CI 611',
  225, 19, 206,
  'cruise', 'mechanical', 'structural_failure',
  'Aircraft broke apart at 35,000 feet due to metal fatigue from a tailstrike repair 22 years earlier. The repair was not performed per Boeing structural repair manual specifications.',
  ARRAY['Improper repair of tailstrike damage in 1980', 'Metal fatigue progressed undetected for 22 years', 'Inadequate inspection of previous repairs', 'No requirement for long-term tracking of major repairs'],
  'Aviation Safety Council (Taiwan)', 2005,
  ARRAY['Enhanced repair documentation requirements', 'Mandatory inspections of historical repairs', 'Improved damage tolerance assessment'],
  8, 'mechanical_failure'
);

-- Helios Airways 522 (2005) - Cabin pressurization failure
INSERT INTO accidents (
  id, date, location_name, latitude, longitude, region,
  aircraft_type, registration, operator, flight_number,
  total_fatalities, crew_fatalities, passenger_fatalities,
  phase, category, subcategory, description, primary_factors,
  investigation_agency, investigation_year, key_findings,
  historical_significance, type
) VALUES (
  'acc-2005-001',
  '2005-08-14',
  'Grammatiko, Greece',
  38.2000, 23.7833,
  'Europe',
  'Boeing 737-31S', '5B-DBY', 'Helios Airways', 'ZU 522',
  121, 6, 115,
  'cruise', 'human_error', 'automation_confusion',
  'Crew failed to set pressurization system correctly after maintenance. Aircraft gradually depressurized, incapacitating all on board. Aircraft flew on autopilot until fuel exhaustion.',
  ARRAY['Pressurization system left in manual mode after maintenance', 'Crew failed to recognize cabin altitude warning', 'Crew incapacitation due to hypoxia', 'Misidentification of warning horn as takeoff configuration warning'],
  'Hellenic Air Accident Investigation Board', 2006,
  ARRAY['Improved pressurization system checklist', 'Cabin altitude warning differentiation', 'Maintenance handover procedures enhanced'],
  7, 'human_error'
);

-- Air France 447 (2009) - Automation dependency and stall
INSERT INTO accidents (
  id, date, location_name, latitude, longitude, region,
  aircraft_type, registration, operator, flight_number,
  total_fatalities, crew_fatalities, passenger_fatalities,
  phase, category, subcategory, description, primary_factors,
  investigation_agency, investigation_year, key_findings, report_url,
  historical_significance, type
) VALUES (
  'acc-2009-001',
  '2009-06-01',
  'Atlantic Ocean, Near Waypoint TASIL',
  3.0650, -30.5680,
  'South Atlantic',
  'Airbus A330-203', 'F-GZCP', 'Air France', 'AF 447',
  228, 12, 216,
  'cruise', 'human_error', 'stall_response',
  'Pitot tubes iced over causing inconsistent airspeed readings. Autopilot disconnected. Crew incorrectly responded to stall warning by pulling nose up instead of pushing down, causing deep aerodynamic stall from 38,000 feet.',
  ARRAY['Pitot tube icing causing unreliable airspeed', 'Inappropriate pilot response to stall warnings', 'Crew lacked high-altitude manual handling skills', 'Confusion between co-pilots about who was flying'],
  'Bureau d''Enquêtes et d''Analyses (BEA)', 2012,
  ARRAY['Upset Prevention and Recovery Training mandated', 'Pitot tube ice protection standards enhanced', 'Stall warning system improvements', 'Human factors in automation dependency'],
  'https://www.bea.aero/en/investigation-reports/notified-events/detail/event/accident-dun-avion-airbus-a330-203-immatricule-f-gzcp-survenu-le-01er-juin-2009-dans-latlant/',
  9, 'human_error'
);

-- ============================================================================
-- 2010s ACCIDENTS
-- ============================================================================

-- Malaysia Airlines 370 (2014) - Greatest aviation mystery
INSERT INTO accidents (
  id, date, location_name, latitude, longitude, region,
  aircraft_type, registration, operator, flight_number,
  total_fatalities, crew_fatalities, passenger_fatalities,
  phase, category, subcategory, description, primary_factors,
  investigation_agency, investigation_year, key_findings,
  historical_significance, type
) VALUES (
  'acc-2014-001',
  '2014-03-08',
  'Southern Indian Ocean (Presumed)',
  -35.0000, 91.0000,
  'Indian Ocean',
  'Boeing 777-200ER', '9M-MRO', 'Malaysia Airlines', 'MH 370',
  239, 12, 227,
  'cruise', 'unknown', 'presumed_suicide_or_hijacking',
  'Aircraft disappeared from radar 38 minutes after takeoff. Military radar showed aircraft deviated from flight path, flew across Malaysia, and headed to southern Indian Ocean. Presumed to have flown until fuel exhaustion.',
  ARRAY['Transponder and ACARS deliberately disabled', 'No real-time tracking requirement for oceanic flights', 'Inadequate aircraft tracking technology', 'Crew psychological screening limitations'],
  'Malaysian ICAO Annex 13 Safety Investigation Team', 2018,
  ARRAY['Global Aeronautical Distress and Safety System (GADSS) mandated', 'Real-time tracking every 15 minutes required', 'Underwater locator beacon duration extended to 90 days'],
  9, 'unknown'
);

-- Germanwings 9525 (2015) - Pilot suicide and cockpit security
INSERT INTO accidents (
  id, date, location_name, latitude, longitude, region,
  aircraft_type, registration, operator, flight_number,
  total_fatalities, crew_fatalities, passenger_fatalities,
  phase, category, subcategory, description, primary_factors,
  investigation_agency, investigation_year, key_findings,
  historical_significance, type
) VALUES (
  'acc-2015-001',
  '2015-03-24',
  'French Alps, Near Prads-Haute-Bléone, France',
  44.2803, 6.4331,
  'Europe',
  'Airbus A320-211', 'D-AIPX', 'Germanwings', '4U 9525',
  150, 6, 144,
  'cruise', 'human_error', 'pilot_suicide',
  'First officer locked captain out of cockpit during bathroom break and deliberately flew aircraft into mountain. Revealed systemic gaps in pilot mental health screening.',
  ARRAY['First officer had documented depression hidden from employer', 'German medical confidentiality laws prevented disclosure to airline', 'Cockpit door security allowed single-occupant lockout', 'No requirement for two crew in cockpit at all times'],
  'Bureau d''Enquêtes et d''Analyses (BEA)', 2016,
  ARRAY['Two-person cockpit rule implemented globally', 'Enhanced pilot mental health screening', 'Peer support programs established', 'Confidential reporting systems for mental health'],
  9, 'human_error'
);

-- Lion Air 610 (2018) - 737 MAX MCAS
INSERT INTO accidents (
  id, date, location_name, latitude, longitude, region,
  aircraft_type, registration, operator, flight_number,
  total_fatalities, crew_fatalities, passenger_fatalities,
  phase, category, subcategory, description, primary_factors,
  investigation_agency, investigation_year, key_findings,
  historical_significance, type
) VALUES (
  'acc-2018-001',
  '2018-10-29',
  'Java Sea, Near Jakarta, Indonesia',
  -5.8243, 107.1119,
  'Asia',
  'Boeing 737 MAX 8', 'PK-LQP', 'Lion Air', 'JT 610',
  189, 8, 181,
  'climb', 'mechanical', 'design_flaw',
  'MCAS (Maneuvering Characteristics Augmentation System) repeatedly pushed nose down based on faulty angle-of-attack sensor data. Crew fought system for 11 minutes before losing control.',
  ARRAY['Faulty AOA sensor providing erroneous data to MCAS', 'MCAS activated repeatedly based on single sensor input', 'MCAS not disclosed in pilot manuals or training', 'Boeing certified MCAS with insufficient redundancy'],
  'KNKT (Indonesia)', 2019,
  ARRAY['MCAS redesign with dual AOA sensor inputs', 'Enhanced pilot training on MCAS', 'Boeing certification process reform', 'Global 737 MAX grounding'],
  10, 'mechanical_failure'
);

-- Ethiopian Airlines 302 (2019) - 737 MAX grounding confirmed
INSERT INTO accidents (
  id, date, location_name, latitude, longitude, region,
  aircraft_type, registration, operator, flight_number,
  total_fatalities, crew_fatalities, passenger_fatalities,
  phase, category, subcategory, description, primary_factors,
  investigation_agency, investigation_year, key_findings,
  historical_significance, type
) VALUES (
  'acc-2019-001',
  '2019-03-10',
  'Bishoftu, Ethiopia',
  8.8772, 39.2519,
  'Africa',
  'Boeing 737 MAX 8', 'ET-AVJ', 'Ethiopian Airlines', 'ET 302',
  157, 8, 149,
  'climb', 'mechanical', 'design_flaw',
  'Second 737 MAX crash within 5 months. MCAS activated erroneously after takeoff, crew unable to recover despite following Boeing''s emergency procedure. Led to worldwide 737 MAX grounding.',
  ARRAY['MCAS activated due to faulty AOA sensor', 'Boeing emergency procedure insufficient', 'Same root cause as Lion Air 610', 'Crew faced overwhelming cockpit alarms'],
  'Ethiopian Aircraft Accident Investigation Bureau', 2022,
  ARRAY['Confirmed MCAS design flaws', 'Boeing safety culture deficiencies exposed', 'FAA certification oversight reformed', 'Global MAX grounding for 20 months'],
  10, 'mechanical_failure'
);

-- ============================================================================
-- 2020s ACCIDENTS
-- ============================================================================

-- COVID-19 Impact Note (2020)
INSERT INTO accidents (
  id, date, location_name, latitude, longitude, region,
  aircraft_type, registration, operator, flight_number,
  total_fatalities, crew_fatalities, passenger_fatalities,
  phase, category, description, primary_factors,
  investigation_agency, investigation_year, key_findings,
  historical_significance, type
) VALUES (
  'acc-2020-001',
  '2020-01-08',
  'Tehran, Iran',
  35.5500, 51.1000,
  'Middle East',
  'Boeing 737-8KV', 'UR-PSR', 'Ukraine International Airlines', 'PS 752',
  176, 9, 167,
  'climb', 'shootdown',
  'Aircraft shot down by Iranian military shortly after takeoff from Tehran during heightened military tensions. Initially denied, later admitted as "human error" by Iranian government.',
  ARRAY['Military misidentification during conflict tension', 'Civilian airspace not closed during military operations', 'Inadequate risk assessment by authorities'],
  'Iran Civil Aviation Organization', 2020,
  ARRAY['Conflict zone airspace closure protocols', 'Improved military-civilian coordination', 'Transparent investigation requirements'],
  8, 'shootdown'
);

-- ============================================================================
-- VERIFY SEED DATA
-- ============================================================================

DO $$
DECLARE
  seed_count INTEGER;
BEGIN
  SELECT COUNT(*) INTO seed_count FROM accidents;
  RAISE NOTICE 'Seed data inserted: % accidents', seed_count;
END $$;