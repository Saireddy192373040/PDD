// Farm2Fork Master QA Catalog: 276 Unique Test Cases Across 24 Screens (>=11 per screen)
// Categories covered: UI/UX, Functional, Unit, Validation, Selenium E2E, Appium E2E, Load/Performance

function buildScreenCases(screenId, screenName, defaultRole, specs) {
  return specs.map(([category, priority, title, precondition, steps, expected, automationKey], idx) => ({
    screenId,
    screen: screenName,
    localIndex: idx + 1,
    category,
    role: defaultRole,
    priority,
    title,
    precondition,
    steps,
    expected,
    automationKey,
  }));
}

const RAW_CASES = [
  // SCR-01: Auth & Login Screen (12 TCs)
  ...buildScreenCases('SCR-01', 'Auth & Login Screen', 'All', [
    ['Selenium E2E', 'Critical', 'App always opens on Login Screen first (no auto-login)', 'Clear/existing session on launch', 'Open Farm2Fork web/mobile URL', 'AuthScreen renders first before any dashboard', 'e2e_auth_login_first'],
    ['UI/UX', 'Critical', 'Only 3 category pills displayed (1. Farmer, 2. Buyer, 3. Admin)', 'On Login screen', 'Inspect category selector buttons', 'Exactly 3 roles visible; expert role is absent', 'e2e_auth_3_categories'],
    ['Functional', 'Critical', 'South Indian Farmer quick demo sign-in (Karthik Subramanian)', 'Farmer category selected', 'Click Karthik demo tile', 'Signed in cleanly as Karthik Subramanian and routed to Farmer Dashboard', 'e2e_farmer_login'],
    ['Functional', 'Critical', 'South Indian Buyer quick demo sign-in (Divya Krishnan)', 'Buyer category selected', 'Click Divya demo tile', 'Signed in cleanly as Divya Krishnan and routed to Marketplace', 'e2e_buyer_login'],
    ['Selenium E2E', 'Critical', 'Single Admin exclusive credential login (Sai Reddy / Saireddy@720)', 'Admin category selected', 'Enter Sai Reddy + Saireddy@720 and submit', 'Signed in as Admin Sai Reddy to Admin Dashboard', 'e2e_admin_login'],
    ['Validation', 'Critical', 'Reject unauthorized Admin username or wrong password', 'Admin category selected', 'Enter fake admin or wrong password', 'Error toast rejects login; no Admin session granted', 'e2e_admin_reject_wrong'],
    ['Functional', 'High', 'Continue with Google opens Google Account Picker offline/OAuth online', 'Farmer or Buyer selected', 'Click Continue with Google button', 'Google Account Picker modal lists South Indian Google profiles or OAuth flow', 'e2e_google_modal'],
    ['Validation', 'High', 'Registration restricts self-signup to Farmer and Buyer only', 'Click Register tab', 'Inspect registration role tabs', 'Only Farmer and Buyer roles appear; Admin registration disabled', 'e2e_register_no_admin'],
    ['Validation', 'High', 'Registration validates matching passwords and @ email format', 'On Register tab', 'Submit mismatched passwords or bad email', 'Validation toast displays error before insert', 'unit_validation_register_pw'],
    ['Validation', 'Critical', 'Blocked user prevented from standard or quick login', 'Admin blocked karthik (is_active=false)', 'Attempt login as blocked user karthik', 'Login fails with blocked-by-Admin message', 'e2e_blocked_login_prevented'],
    ['UI/UX', 'Medium', 'Royal Indigo Light and Dark mode toggle switches CSS data-mode', 'On Login screen', 'Click Sun/Moon theme toggle', 'documentElement data-mode flips dark <-> light smoothly', 'e2e_theme_toggle'],
    ['Appium E2E', 'High', 'Android native launch starts on Login container within 430px mobile view', 'Android APK installed', 'Launch in.farm2fork.app via Appium', 'Login card fits cleanly on phone screen without horizontal overflow', 'appium_login_screen'],
  ]),

  // SCR-02: Global Navigation & Header Shell (12 TCs)
  ...buildScreenCases('SCR-02', 'Global Navigation & Header Shell', 'All', [
    ['UI/UX', 'High', 'Farm2Fork brand logo and Royal Indigo header render cleanly', 'Signed in', 'Inspect top header bar', 'Farm2Fork branding and SVG BrandLogo render without broken assets', 'e2e_brand_header'],
    ['Functional', 'Critical', 'Database Studio hidden from Farmer sidebar & bottom tabs', 'Signed in as Farmer', 'Inspect nav links for Database Studio', 'No Database Studio link exists for Farmer role', 'e2e_farmer_no_db'],
    ['Functional', 'Critical', 'Database Studio hidden from Buyer sidebar & bottom tabs', 'Signed in as Buyer', 'Inspect nav links for Database Studio', 'No Database Studio link exists for Buyer role', 'e2e_buyer_no_db'],
    ['Functional', 'High', 'Multi-language dropdown switches UI translations across 6 Indian languages', 'Signed in', 'Select Hindi or Telugu in language picker', 'Header and menu labels translate dynamically', 'e2e_language_switch'],
    ['Functional', 'Medium', 'GPS refresh updates city, state, and nearest APMC mandi', 'Signed in', 'Click GPS refresh badge', 'Toast confirms live/cached location and nearest APMC distance', 'e2e_gps_refresh'],
    ['UI/UX', 'Medium', 'Sidebar collapse toggle shrinks desktop rail smoothly', 'Desktop viewport >=1024px', 'Click collapse arrow in sidebar', 'Sidebar toggles compact width w-20 without clipping icons', 'e2e_sidebar_collapse'],
    ['UI/UX', 'High', 'Desktop Mobile UI preview switch wraps app inside 430px phone shell', 'Web view on desktop', 'Click Mobile UI button in header', 'AppShell renders centered 430px frame with 5-tab bottom bar', 'e2e_mobile_ui_toggle'],
    ['Functional', 'High', 'Cart icon badge updates immediately when items are added', 'Buyer adds item to cart', 'Inspect header Cart icon', 'Amber pill displays accurate item count > 0', 'e2e_cart_badge_update'],
    ['Functional', 'High', 'Notification bell badge reflects unread notifications count', 'Signed in', 'Inspect bell badge', 'Unread count matches notifications unread state', 'unit_notifications_unread'],
    ['Functional', 'High', 'Sign Out returns cleanly to Login page and clears active session', 'Signed in', 'Click Sign Out button', 'Returns immediately to AuthScreen', 'e2e_logout'],
    ['Validation', 'Critical', 'Direct navigation to database route blocked for non-Admin roles', 'Signed in as Farmer/Buyer', 'Call navigateTo(database)', 'Redirects safely to Dashboard; DatabaseStudio blocked', 'unit_db_route_guard'],
    ['Appium E2E', 'High', 'Mobile bottom navigation 5-tab bar and More launcher sheet scroll smoothly', 'Mobile shell / Android app', 'Tap More button on bottom bar', 'Grid launcher displays all role tools and quick settings', 'appium_more_drawer'],
  ]),

  // SCR-03: Smart Search Modal (11 TCs)
  ...buildScreenCases('SCR-03', 'Smart Search Modal (In-App First -> Google)', 'All', [
    ['Selenium E2E', 'Critical', 'Header search bar Enter key opens Smart Search Modal with query', 'Signed in', 'Type Turmeric into header search and press Enter', 'Smart Search Modal opens pre-populated with Turmeric', 'e2e_search_modal_open'],
    ['Functional', 'Critical', 'Step 1 displays matching Products & stock details before Google link', 'Search query = Turmeric', 'Inspect Step 1 Farm2Fork Database Matches', 'Displays Organic Turmeric Finger, Karthik Subramanian, ₹180/kg, stock', 'e2e_search_inapp_products'],
    ['Functional', 'High', 'Step 1 matches registered South Indian Farmers & Buyers by name or state', 'Search query = Divya', 'Type Divya in Smart Search', 'Matches Buyer Divya Krishnan with state, company & email', 'e2e_search_inapp_users'],
    ['Functional', 'High', 'Step 1 matches live Orders by ORD- ID or status', 'Search query = ORD-2026', 'Type ORD-2026 in Smart Search', 'Matches real trade orders with farmer, buyer, qty, and ₹ total', 'e2e_search_inapp_orders'],
    ['Functional', 'High', 'Step 1 matches Seasonal Demand Zones (High Loot / High Price / Low Price)', 'Search query = Guntur', 'Type Guntur in Smart Search', 'Shows Guntur Kharif zone badge, expected price & e-NAM match', 'e2e_search_inapp_zones'],
    ['Functional', 'High', 'Step 2 Go to Google Search link builds valid encoded URL after in-app results', 'Search query active', 'Inspect Step 2 card below Step 1', 'Shows external google.com/search?q=... and enam.gov.in links', 'e2e_search_google_second'],
    ['Functional', 'Medium', 'Ctrl+K keyboard shortcut opens Smart Search globally', 'Signed in anywhere', 'Press Ctrl+K', 'Smart Search modal toggles open', 'unit_shortcut_ctrl_k'],
    ['Validation', 'Medium', 'Unknown query shows graceful zero-match notice then Google CTA', 'Search query = xyz123unknown', 'Enter unmatched term', 'Displays 0 Farm2Fork matches clearly with working Google fallback', 'e2e_search_no_match'],
    ['Functional', 'High', 'Clicking matched Product closes search modal and jumps to Marketplace', 'Search result visible', 'Click matched product card', 'Modal closes and opens Marketplace/My Products', 'e2e_search_click_route'],
    ['UI/UX', 'Medium', 'Quick suggestion chips populate query and refresh matches immediately', 'Modal open', 'Click Guntur Teja Chilli quick chip', 'Results immediately filter for Teja Chilli', 'e2e_search_quick_chip'],
    ['Appium E2E', 'Medium', 'Search icon opens full-width responsive modal cleanly on Android viewport', 'Mobile app active', 'Tap 🔍 icon in topbar', 'Input focuses and results scroll cleanly inside mobile frame', 'appium_search_modal'],
  ]),

  // SCR-04: Farmer Dashboard (11 TCs)
  ...buildScreenCases('SCR-04', 'Farmer Dashboard', 'Farmer', [
    ['Functional', 'Critical', 'Farmer real revenue KPI computed live from non-cancelled orders', 'Signed in as Karthik Subramanian', 'Inspect My Real Revenue KPI card', 'Displays exact ₹57,000 sum of Karthik real orders (ORD-1201 + ORD-1211)', 'unit_farmer_real_revenue'],
    ['Functional', 'Critical', 'Farmer Orders Received KPI matches exact active+delivered count', 'Signed in as Karthik Subramanian', 'Inspect Orders Received KPI', 'Shows 2 real orders with 2 delivered status breakdown', 'e2e_farmer_dashboard_kpis'],
    ['Functional', 'High', 'Farmer Listed Stock KPI sums exact quantity across own products', 'Signed in as Karthik Subramanian', 'Inspect Listed Stock Inventory', 'Sums Turmeric 950kg + Banana 850 dozen = 1,800 units', 'unit_farmer_stock_sum'],
    ['UI/UX', 'High', 'Farm location and primary crop header banner renders farmer details cleanly', 'Signed in as Farmer', 'View top banner', 'Shows Cauvery Turmeric & Banana Estate, Erode, Tamil Nadu', 'e2e_farmer_banner'],
    ['Functional', 'High', 'Quick action pills navigate to e-NAM & ML Forecast and Demand Map', 'On Farmer Dashboard', 'Click e-NAM & ML Forecast pill', 'Navigates to MarketPricesPage cleanly', 'e2e_farmer_quick_enam'],
    ['Functional', 'Medium', 'Top bar shows real active Buyer count and active Farmer count', 'On Farmer Dashboard', 'Inspect Active Buyers/Farmers pills', 'Displays exact 5 active buyers & 6 active farmers', 'unit_farmer_counts'],
    ['Functional', 'Medium', 'Notifications summary lists latest 3 alerts and links to full center', 'On Farmer Dashboard', 'Click View All on Notifications widget', 'Navigates to Notifications page', 'e2e_farmer_notif_link'],
    ['Functional', 'Medium', 'Daily e-NAM snapshot table links cleanly to ML Price Predictor', 'On Farmer Dashboard', 'Click Open ML Predictor button', 'Navigates to MarketPricesPage', 'e2e_farmer_ml_link'],
    ['Validation', 'High', 'Zero hardcoded legacy Naidu/Sanjay/Certificates cards on dashboard', 'On Farmer Dashboard', 'Inspect DOM text', 'None of Naidu/Sanjay/Certificates strings exist anywhere', 'e2e_no_legacy_strings'],
    ['UI/UX', 'Medium', 'KPI grid stacks 1-col on mobile and 4-col on desktop smoothly', 'Resize viewport', 'Check responsive grid breakpoints', 'Cards never clip or overlap text', 'e2e_farmer_responsive'],
    ['Appium E2E', 'High', 'Farmer Dashboard scrolls vertically smoothly on Android touch screen', 'Logged in as Farmer on Android', 'Swipe vertical feed', 'All KPIs, Quick Actions & e-NAM rows scroll smoothly', 'appium_farmer_dash'],
  ]),

  // SCR-05: Buyer Dashboard (11 TCs)
  ...buildScreenCases('SCR-05', 'Buyer Dashboard', 'Buyer', [
    ['Functional', 'Critical', 'Buyer My Total Spent KPI equals exact sum of own real orders', 'Signed in as Divya Krishnan', 'Inspect My Total Spent KPI card', 'Displays ₹46,000 (ORD-1203 ₹15k + ORD-1204 ₹15k + ORD-1208 ₹16k)', 'unit_buyer_real_spent'],
    ['Functional', 'High', 'Buyer Active In-Progress and Completed Orders counts match orders DB', 'Signed in as Divya Krishnan', 'Inspect order status KPIs', 'Active = 1 (ORD-1204), Completed = 2 (ORD-1203, ORD-1208)', 'e2e_buyer_dashboard_kpis'],
    ['Functional', 'High', 'Verified Active Farmers count updates dynamically when Admin blocks a farmer', 'Admin blocks 1 farmer', 'Reload Buyer Dashboard', 'Active Farmers count decrements from 6 to 5', 'unit_buyer_active_farmer_count'],
    ['Functional', 'Critical', 'Produce from blocked farmers hidden from Buyer Dashboard featured grid', '1 farmer blocked', 'Check featured produce cards', 'Blocked farmer items do not appear in Buyer grid', 'unit_blocked_farmer_hidden'],
    ['Functional', 'High', 'Seasonal Demand Map and My Spend History shortcuts route accurately', 'On Buyer Dashboard', 'Click Seasonal Demand Map button', 'Opens SupplyChainPage demand hotspots view', 'e2e_buyer_demand_shortcut'],
    ['Functional', 'High', 'Featured Add 10 button pushes item into Cart and opens Cart drawer', 'On Buyer Dashboard', 'Click Add 10 kg on produce card', 'Cart opens with selected item qty=10', 'e2e_buyer_quick_add'],
    ['UI/UX', 'Medium', 'Produce cards display stock availability and Grade A+/A badge cleanly', 'On Buyer Dashboard', 'Inspect produce card badges', 'Live stock and grade badge show clearly on image header', 'e2e_buyer_card_ui'],
    ['Validation', 'Medium', 'Unit prices format with Indian rupee symbol and unit denominator', 'On Buyer Dashboard', 'Check price text on cards', 'Displays ₹price/unit properly formatted', 'unit_currency_format'],
    ['Functional', 'High', 'Buyer Login defaults directly to Marketplace or Dashboard cleanly', 'Sign in as Buyer', 'Verify initial landing route', 'Lands directly inside Buyer shopping flow', 'e2e_buyer_landing'],
    ['UI/UX', 'Medium', 'Hover elevation and card borders respect Royal Indigo palette', 'On Buyer Dashboard', 'Inspect computed theme styles', 'Uses Royal Indigo surface and Saffron accent variables', 'e2e_theme_palette'],
    ['Appium E2E', 'High', 'Buyer taps Featured Add 10 on mobile and opens slide-over Cart cleanly', 'Android app as Buyer', 'Tap Add 10 button', 'Cart drawer opens smoothly inside phone viewport', 'appium_buyer_quick_add'],
  ]),

  // SCR-06: Admin Dashboard (12 TCs)
  ...buildScreenCases('SCR-06', 'Admin Dashboard', 'Admin', [
    ['Functional', 'Critical', 'Registered Farmers KPI shows real total, active, and blocked counts', 'Signed in as Sai Reddy Admin', 'Check Registered Farmers card', 'Shows 6 total (6 Active, 0 Blocked initially)', 'e2e_admin_farmer_count'],
    ['Functional', 'Critical', 'Registered Buyers KPI shows real total, active, and blocked counts', 'Signed in as Sai Reddy Admin', 'Check Registered Buyers card', 'Shows 5 total (5 Active, 0 Blocked initially)', 'e2e_admin_buyer_count'],
    ['Functional', 'Critical', 'Farmers Total Revenue equals Buyers Total Spending (₹0 difference)', 'Signed in as Admin', 'Inspect Master Ledger Reconciliation banner', 'Shows Farmers = ₹3,68,900, Buyers = ₹3,68,900, ✓ TALLIED 100%', 'unit_master_tally'],
    ['Functional', 'High', 'Farmer Revenue and Buyer Spending Chart.js bar charts render without errors', 'On Admin Dashboard', 'Inspect both canvas charts', 'Chart canvases render non-zero widths cleanly', 'e2e_admin_charts'],
    ['Functional', 'High', 'Quick buttons navigate to Manage Farmers, Buyers, Demand & Stocks, Full Tally', 'On Admin Dashboard', 'Click Demand & State Stocks button', 'Opens SupplyChainPage with State Stocks tab available', 'e2e_admin_nav_buttons'],
    ['Functional', 'High', 'Real Orders KPI excludes cancelled orders from revenue totals', 'Cancel 1 test order in analytics', 'Run computePlatformAnalytics', 'Cancelled order excluded cleanly from both Farmer & Buyer sums', 'unit_cancelled_excluded'],
    ['Validation', 'Critical', 'Admin revenue tally updates synchronously right after any new Buyer checkout', 'Buyer completes checkout', 'Switch to Admin Dashboard', 'Farmers Earned and Buyers Spent both increment identically', 'e2e_realtime_tally_after_checkout'],
    ['UI/UX', 'Medium', '5-KPI desktop grid displays clean gradient bottom borders', 'Desktop viewport', 'Inspect Admin KPI strip', '5 cards aligned cleanly with Indigo-Amber bars', 'e2e_admin_kpi_ui'],
    ['Functional', 'High', 'Block/Unblock count badges reflect state transitions immediately', 'Block 1 farmer & 1 buyer', 'Inspect Admin KPI sub-badges', 'Active/Blocked counts match live database state', 'unit_block_counts'],
    ['Validation', 'High', 'Database Studio accessible only inside Admin session', 'Signed in as Sai Reddy', 'Check Admin security access to DB view', 'DatabaseStudio allowed only when role === admin', 'unit_admin_db_only'],
    ['UI/UX', 'Medium', 'Zero synthetic mock numbers (like fake 50,248 farmers) remain', 'On Admin Dashboard', 'Inspect all numbers', 'All counts strictly reflect real DB rows', 'e2e_admin_no_mock_numbers'],
    ['Appium E2E', 'High', 'Admin Dashboard Master Tally strip readable on narrow 390px Android screen', 'Android app as Admin', 'View top banner and KPI cards', 'Text wraps cleanly with zero clipped badges', 'appium_admin_dash'],
  ]),

  // SCR-07: AI Crop Disease Clinic (12 TCs)
  ...buildScreenCases('SCR-07', 'AI Crop Disease Clinic', 'Farmer', [
    ['Functional', 'High', 'Displays 8 quick Indian sample crops for instant pathology scanning', 'On AI Detection page', 'View sample crop cards', '8 clickable sample crops displayed (Tomato, Paddy, Potato, etc.)', 'e2e_ai_samples_render'],
    ['Functional', 'High', 'Running scan on sample crop outputs disease classification and health score', 'On AI Detection page', 'Click Tomato Early Blight sample & Analyze', 'Displays Disease name, Confidence %, Health Score %, and bounding box', 'e2e_ai_run_scan'],
    ['Functional', 'Medium', 'Scan persists into db ai_scans table and updates scan counter', 'Scan completed', 'Check db ai_scans records', 'New AIScanRecord appended with ISO timestamp', 'unit_ai_scan_persist'],
    ['Functional', 'Medium', 'Displays exact ICAR treatment medicine, fertilizer, and water prescription', 'Scan result rendered', 'Inspect recommendation grid', 'Displays Mancozeb/Metalaxyl/NPK/irrigation dosage clearly', 'e2e_ai_prescription'],
    ['Validation', 'Medium', 'Requires image upload or sample selection before starting scan', 'No image loaded', 'Click Analyze without sample', 'Prevents empty scan or shows informative toast prompt', 'unit_ai_require_image'],
    ['Functional', 'Medium', 'File upload input accepts JPEG/PNG leaf photos from device', 'On AI Detection page', 'Inspect file input accept attribute', 'Accepts image/* and previews image cleanly', 'e2e_ai_upload_input'],
    ['UI/UX', 'Medium', 'Severity badge color-codes healthy (emerald) vs critical/high (rose)', 'Result rendered', 'Inspect severity badge class', 'Distinct visual color matches severity tier', 'e2e_ai_severity_badge'],
    ['Functional', 'Medium', 'Camera capture integration triggers Capacitor Camera plugin cleanly on native', 'Native runtime', 'Verify capacitor.ts takeCropPhoto helper', 'Gracefully invokes Camera or falls back cleanly on web', 'unit_capacitor_camera'],
    ['Validation', 'Low', 'Confidence percentage always bounded between 70% and 99%', 'Check DISEASES_DB bounds', 'Validate all 9 disease entries', 'All healthPct & confidence ranges stay within [0, 100]', 'unit_diseases_bounds'],
    ['Functional', 'Medium', 'Search Google link queries detected disease treatment externally', 'Scan complete', 'Inspect search action button', 'Passes detected disease name to Smart Search / Google', 'e2e_ai_search_disease'],
    ['UI/UX', 'Medium', 'Vision labels and dominant hex swatches render neatly below preview', 'Scan complete', 'Inspect color chips', 'RGB/Hex dominant chips render cleanly', 'e2e_ai_color_chips'],
    ['Appium E2E', 'High', 'Mobile user can tap sample crop and read diagnosis cards without horizontal scroll', 'Android app on AI Scan', 'Tap sample crop and scroll diagnosis', 'Single column layout fits touch screen cleanly', 'appium_ai_scan'],
  ]),

  // SCR-08: IoT Sensor Telemetry Monitor (11 TCs)
  ...buildScreenCases('SCR-08', 'IoT Sensor Telemetry Monitor', 'Farmer', [
    ['Functional', 'High', 'Renders all 10 farm IoT sensors (Moisture, NPK, pH, Temp, Solar, LoRa)', 'On IoT Monitor page', 'Count sensor telemetry cards', '10 distinct IoT sensor cards rendered', 'e2e_iot_10_sensors'],
    ['Functional', 'High', 'Live sensor refresh perturbs readings within hardware min/max envelope', 'On IoT Monitor page', 'Click Refresh Readings', 'Sensor values update cleanly within defined [min, max]', 'e2e_iot_refresh'],
    ['Validation', 'Medium', 'Out-of-range readings highlight Alert vs Optimal status badge accurately', 'Compare reading vs normal [a, b]', 'Inspect status pills', 'Shows Optimal inside normal range and Alert outside', 'unit_iot_threshold_logic'],
    ['Functional', 'Medium', 'Drip irrigation automation toggle updates valve state cleanly', 'On IoT Monitor page', 'Toggle Smart Drip Irrigation switch', 'Toast confirms pump state toggle', 'e2e_iot_irrigation_toggle'],
    ['UI/UX', 'Medium', 'Progress bars visually indicate sensor value relative to min/max scale', 'On IoT Monitor page', 'Inspect progress gauge widths', 'Progress fill width strictly between 0% and 100%', 'e2e_iot_progress_bars'],
    ['Functional', 'Medium', 'Soil NPK values match reasonable agronomic ranges (N/P/K in kg/ha)', 'On IoT Monitor', 'Validate SEED_SENSORS NPK bounds', 'Nitrogen 50-400, Phosphorus 10-100, Potassium 50-500 kg/ha', 'unit_iot_seed_bounds'],
    ['Functional', 'Medium', 'Auto-polling toggle can be turned ON and OFF cleanly', 'On IoT Monitor page', 'Toggle Live Stream switch', 'Starts/stops interval without memory leaks', 'e2e_iot_autostream'],
    ['UI/UX', 'Low', 'Solar battery voltage and LoRa RSSI cards use clear engineering units', 'On IoT Monitor page', 'Check unit labels V and dBm', 'Displays 12.8 V and -72 dBm cleanly', 'e2e_iot_units'],
    ['Validation', 'Medium', 'Soil pH stays strictly within acidic-to-alkaline bounds [4.0, 9.0]', 'Check SEED_SENSORS', 'Inspect soil_ph bounds', 'soil_ph normal [6.0, 7.5], min 4, max 9', 'unit_iot_ph_bounds'],
    ['Functional', 'Low', 'Telemetry export / alert threshold button notifies farmer cleanly', 'On IoT Monitor page', 'Click Calibrate / Test Alert button', 'Displays toast notification', 'e2e_iot_toast'],
    ['Appium E2E', 'Medium', 'IoT sensor cards display cleanly in 2-col/1-col responsive grid on Android', 'Android app on IoT tab', 'Scroll IoT sensors', 'Values legible and pump switch large enough for touch', 'appium_iot_grid'],
  ]),

  // SCR-09: Smart AI Advisor (11 TCs)
  ...buildScreenCases('SCR-09', 'Smart AI Advisor', 'Farmer', [
    ['Functional', 'High', 'Renders all 6 personalized AI Advisor cards (Crop, Water, NPK, Pest, Harvest, Govt)', 'On Advisor page', 'Count advisor cards', '6 categorized recommendation cards shown', 'e2e_advisor_cards'],
    ['Functional', 'Medium', 'Government schemes card covers PM-KISAN, PMFBY, and PM-KUSUM accurately', 'On Advisor page', 'Inspect Government Schemes card', 'Lists real Indian farmer DBT & solar subsidies', 'e2e_advisor_schemes'],
    ['Functional', 'Medium', 'Interactive soil/crop query asks advisor and displays contextual advice', 'On Advisor page', 'Submit custom farming question', 'Advisor responds with structured fertilizer/water guidance', 'e2e_advisor_ask'],
    ['UI/UX', 'Medium', 'Priority badges (High/Medium/Low) visually differentiate urgency levels', 'On Advisor page', 'Inspect card priority badges', 'Color-coded priority pills visible on each card', 'e2e_advisor_priority_badges'],
    ['Validation', 'Medium', 'Empty question prompt blocked gracefully without broken card', 'On Advisor page', 'Submit whitespace prompt', 'Requires valid crop/soil text before submitting', 'unit_advisor_validation'],
    ['Functional', 'Medium', 'Advisor action links connect directly to Smart Search for scheme checks', 'On Advisor page', 'Click Check Scheme / Learn More', 'Opens Smart Search Modal prefilled cleanly', 'e2e_advisor_search_link'],
    ['Functional', 'Low', 'Recommends crops matching Farmer profile primary crop when available', 'Farmer logged in', 'Verify crop advisor relevance', 'References user farm context accurately', 'unit_advisor_context'],
    ['Validation', 'Medium', 'Zero broken external URLs inside advisor recommendation items', 'Check ADVISOR_RECS data', 'Validate structure', 'All 6 items have valid category, rec, and priority', 'unit_advisor_data_integrity'],
    ['UI/UX', 'Low', 'Readable typography & bullet spacing in Dark and Light modes', 'Toggle Light/Dark on Advisor', 'Verify text contrast', 'High contrast readable text across cards', 'e2e_advisor_theme'],
    ['Functional', 'Medium', 'Harvest window guidance links seamlessly to e-NAM & ML Price Predictor', 'On Advisor page', 'Inspect harvest window guidance', 'Guides farmer to check APMC ML trend', 'e2e_advisor_harvest_note'],
    ['Appium E2E', 'Medium', 'Advisor cards stack single-column on Android mobile interface', 'Android app More -> Smart Advisor', 'Scroll all 6 advice blocks', 'Smooth scroll with crisp card spacing', 'appium_advisor'],
  ]),

  // SCR-10: Farmer My Products Management (11 TCs)
  ...buildScreenCases('SCR-10', 'Farmer My Products Management', 'Farmer', [
    ['Functional', 'Critical', 'My Products filters strictly to signed-in Farmer own produce lots', 'Signed in as Karthik Subramanian', 'Open My Products page', 'Shows Karthik products (Organic Turmeric Finger & Cavendish Bananas)', 'e2e_my_products_filter'],
    ['Functional', 'Critical', 'List My Produce modal validates input and adds new harvest batch to DB', 'On My Products page', 'Click + List My Produce -> enter Mysore Pak Mango -> Save', 'New product immediately appears in list and increases state stock', 'e2e_add_produce'],
    ['Validation', 'High', 'Rejects produce listing when title is empty or price is non-numeric', 'Add Produce modal open', 'Leave name empty or enter abc price -> Save', 'Shows error toast; does not insert invalid product', 'unit_produce_validation'],
    ['Functional', 'High', 'Auto-assigns farmer ID, farmer name, and location from logged-in Farmer', 'Karthik creates new product', 'Inspect saved record in db products', 'farmer_id=f-karthik-001, location=Erode, Tamil Nadu', 'unit_produce_owner_metadata'],
    ['UI/UX', 'Medium', 'Category emojis auto-map cleanly (grains->🌾, spices->🌿, fruits->🥭)', 'Create product across categories', 'Verify assigned emoji', 'Correct category icon assigned cleanly', 'unit_emoji_mapping'],
    ['Functional', 'Medium', 'Farmer search box filters own products by name or variety', 'On My Products page', 'Type Turmeric into search input', 'Narrows down to Turmeric lot cleanly', 'e2e_my_products_search'],
    ['Functional', 'Medium', 'Sort dropdown orders products Low-to-High and High-to-Low', 'On My Products page', 'Select Price: High to Low', 'Turmeric (₹180) renders before Bananas (₹40)', 'e2e_my_products_sort'],
    ['UI/UX', 'Medium', 'Organic badge & Grade A+/A tags render over thumbnail banner', 'On My Products page', 'Inspect product cards', 'Organic and Grade badges clearly legible', 'e2e_my_products_badges'],
    ['Validation', 'High', 'Minimum stock qty saved cleanly as positive number', 'Create new product', 'Verify typeof quantity === number and >= 0', 'Valid numeric stock stored for Admin state matrix', 'unit_stock_numeric'],
    ['Functional', 'Medium', 'New listed produce immediately visible to Buyers in Marketplace', 'Karthik adds produce', 'Log in as Buyer and check Marketplace', 'Newly added crop appears for purchase', 'e2e_farmer_to_buyer_sync'],
    ['Appium E2E', 'High', 'Farmer opens + List My Produce modal smoothly on Android viewport', 'Android app as Farmer', 'Tap More -> My Products -> + List', 'Form fields stack neatly above keyboard area', 'appium_add_produce'],
  ]),

  // SCR-11: Buyer Marketplace Discovery (12 TCs)
  ...buildScreenCases('SCR-11', 'Buyer Marketplace Discovery', 'Buyer', [
    ['Functional', 'Critical', 'Displays all 12 verified South Indian crop listings from active farmers', 'Signed in as Buyer', 'Open Marketplace page', 'Renders all active South Indian farm lots cleanly', 'e2e_marketplace_list'],
    ['Functional', 'Critical', 'Hides all produce belonging to any Farmer blocked by Admin', 'Admin blocks 1 farmer', 'Open Buyer Marketplace', 'Blocked farmer listings completely filtered out', 'e2e_marketplace_hides_blocked'],
    ['Functional', 'High', 'Category filter pills (Grains, Veggies, Fruits, Spices, Seeds) filter live', 'On Marketplace page', 'Click Spices pill', 'Filters strictly to Turmeric & Guntur Teja Chilli', 'e2e_marketplace_category'],
    ['Functional', 'High', 'Organic Produce Only checkbox filters out non-organic batches', 'On Marketplace page', 'Check Show Organic Produce Only', 'Removes non-organic lots like Hybrid Tomatoes/Onion', 'e2e_marketplace_organic'],
    ['Functional', 'High', 'Search input matches crop name, farmer name, variety, and state', 'On Marketplace page', 'Search Anitha', 'Displays Anitha Reddy products cleanly', 'e2e_marketplace_search'],
    ['Functional', 'High', 'Clicking + Add to Cart opens Quantity Picker Modal with presets (5..100)', 'On Marketplace page', 'Click + Add to Cart on Turmeric', 'Opens modal showing Farmer, Rate ₹180, presets, Exact Order Total', 'e2e_marketplace_qty_modal'],
    ['Validation', 'High', 'Quantity modal calculates exact 100% direct farmer payout with zero cess variance', 'Quantity Modal open', 'Set qty = 10 on ₹180 Turmeric', 'Exact Order Total displays ₹1,800 (Commission ₹0)', 'e2e_marketplace_exact_total'],
    ['Functional', 'Medium', 'Price Low-to-High & High-to-Low sort selects reorder grid accurately', 'On Marketplace page', 'Change sort to Price: Low to High', '₹25 Tomato precedes ₹450 Mango', 'e2e_marketplace_sort'],
    ['UI/UX', 'Medium', 'Each card clearly displays available stock quantity and unit', 'On Marketplace page', 'Inspect Stock: X unit label', 'Stock count visible before buying', 'e2e_marketplace_stock_label'],
    ['Validation', 'Medium', 'Quantity input clamps minimum quantity cleanly to >= 1', 'Quantity Modal open', 'Try decrement below 1', 'Never allows 0 or negative quantity', 'unit_qty_clamp'],
    ['Functional', 'Medium', 'Empty filter combination renders friendly No Produce Matches state', 'On Marketplace page', 'Search zzznomatch999', 'Clean empty state shown without JS error', 'e2e_marketplace_empty'],
    ['Appium E2E', 'High', 'Buyer scrolls horizontal category chips and taps Add to Cart on Android', 'Android app on Marketplace', 'Swipe pills & tap item card', 'Quantity modal opens crisply on 390px screen', 'appium_marketplace'],
  ]),

  // SCR-12: Shopping Cart & Direct APMC Checkout (12 TCs)
  ...buildScreenCases('SCR-12', 'Shopping Cart & Direct APMC Checkout', 'Buyer', [
    ['Selenium E2E', 'Critical', 'Adding items updates Cart slide-over drawer with exact live subtotal', 'Buyer adds Organic Turmeric x10', 'Open Cart drawer', 'Shows Organic Turmeric Finger x10 = ₹1,800, Platform Fee ₹0', 'e2e_cart_subtotal'],
    ['Functional', 'High', '+ and - quantity steppers recalculate line item and total payable live', 'Item in cart', 'Click + button in cart', 'Quantity increments to 11 and subtotal updates to ₹1,980', 'e2e_cart_stepper'],
    ['Functional', 'High', 'Removing item from Cart updates drawer & badge immediately', 'Item in cart', 'Click Remove', 'Cart empties cleanly and badge resets to 0', 'e2e_cart_remove'],
    ['Functional', 'High', 'Checkout Modal renders 3 payment tabs (UPI QR, NEFT/Card, Mandi COD)', 'Click Direct Checkout', 'Inspect payment method tabs', 'Displays real QR code for farm2fork@icici UPI ID', 'e2e_checkout_tabs'],
    ['Selenium E2E', 'Critical', 'Confirming multi-farmer Cart splits cleanly into 1-to-1 tallied per-farmer orders', 'Cart has Karthik + Lakshmi items', 'Complete checkout', 'Creates 2 distinct orders preserving exact Farmer Revenue === Buyer Spend', 'e2e_checkout_multi_farmer_split'],
    ['Validation', 'Critical', 'Checkout decrements exact ordered quantity from each product live stock', 'Product had 950kg; buyer orders 10kg', 'Complete checkout & inspect products', 'Product quantity decrements from 950 to 940', 'e2e_checkout_stock_decrement'],
    ['Functional', 'High', 'Completing checkout clears cart and auto-navigates to Customer Spend History', 'Checkout completed', 'Observe navigation & cart badge', 'Routes to Orders page with new ORD- ID visible', 'e2e_checkout_redirect_orders'],
    ['Validation', 'High', 'Platform commission remains ₹0 guaranteeing zero tally discrepancy', 'Checkout open', 'Verify Subtotal === Total Payable', 'No unattributed fee creates ledger imbalance', 'unit_checkout_zero_variance'],
    ['Functional', 'Medium', 'UPI QR encodes correct total amount parameter & merchant handle', 'UPI tab active', 'Verify QR string value', 'Contains upi://pay?pa=farm2fork@icici&pn=Farm2Fork&am=...', 'unit_upi_qr_string'],
    ['UI/UX', 'Medium', 'Empty cart displays friendly CTA instead of disabled broken checkout button', 'Cart empty', 'Open Cart drawer', 'Shows empty cart graphic clearly', 'e2e_cart_empty_state'],
    ['Validation', 'Medium', 'Cart persists safely in localStorage across drawer open/close', 'Items added', 'Close & reopen drawer', 'Items and quantities preserved accurately', 'e2e_cart_persistence'],
    ['Appium E2E', 'High', 'Mobile Checkout drawer & QR dialog fit completely inside 430px width', 'Android app checkout', 'Proceed to Checkout', 'Buttons remain reachable without bottom nav overlap', 'appium_checkout'],
  ]),

  // SCR-13: Orders & Customer Spending History (12 TCs)
  ...buildScreenCases('SCR-13', 'Orders & Customer Spending History', 'Buyer', [
    ['Selenium E2E', 'Critical', 'Buyer Orders History shows ONLY that logged-in customer own orders', 'Logged in as Divya Krishnan', 'Open Orders & Spend History', 'Lists exactly Divya orders (ORD-1203, ORD-1204, ORD-1208); excludes Harishankar/Aravindhan', 'e2e_buyer_orders_filtered'],
    ['Selenium E2E', 'Critical', 'My Real Total Spent KPI matches table footer sum to exact rupee', 'Logged in as Divya Krishnan', 'Compare KPI card vs table footer', 'Both display ₹46,000 exact sum of customer spend history', 'e2e_buyer_spent_matches_footer'],
    ['Functional', 'High', 'Switching to another Buyer (Harishankar Nair) updates Total Spent dynamically', 'Log in as Harishankar Nair', 'Open Orders & Spend History', 'Updates live to ₹1,09,500 (ORD-1201 ₹45k + ORD-1202 ₹64.5k)', 'e2e_different_buyer_spent'],
    ['Functional', 'High', 'Buyer average spend per order & delivered lot count compute cleanly', 'Logged in as Buyer', 'Check 4-card summary strip', 'Delivered count and average order value match real rows', 'unit_buyer_avg_order'],
    ['Functional', 'High', 'Farmer Orders page shows real earned sum across their received orders', 'Logged in as Anitha Reddy', 'Open Orders page', 'Shows ₹78,500 (ORD-1202 ₹64.5k + ORD-1212 ₹14k)', 'e2e_farmer_orders_real'],
    ['Functional', 'High', 'Admin Orders table displays Master Ledger totals and live ✓ TALLIED badge', 'Logged in as Sai Reddy Admin', 'Open Manage Orders page', 'Shows Farmers=₹3,68,900, Buyers=₹3,68,900, ✓ 100% TALLIED', 'e2e_admin_orders_tally'],
    ['Functional', 'High', 'Admin can update any order status dropdown live (pending->delivered)', 'Admin on Orders page', 'Change ORD-20261212 status to delivered', 'Order status updates cleanly and toast confirms change', 'e2e_admin_order_status_change'],
    ['Validation', 'Critical', 'Cancelling an order removes it from Tallied Revenue & Buyer Spend totals', 'Admin sets order to cancelled', 'Inspect Analytics tally', 'Both Farmer earned and Buyer spent drop by exact cancelled amount', 'unit_cancel_order_reconciles'],
    ['Functional', 'Medium', 'Track Map button navigates directly to Supply Chain / Demand Map', 'On Orders table', 'Click Map action button', 'Opens SupplyChainPage cleanly', 'e2e_orders_map_btn'],
    ['UI/UX', 'Medium', 'Horizontal table scroll handles all columns on mobile widths cleanly', 'Mobile 390px viewport', 'Scroll Orders table horizontally', 'No page-wide horizontal overflow outside table wrapper', 'e2e_orders_table_scroll'],
    ['Validation', 'Medium', 'New checkout order immediately appears in Customer Spending History and adds to Total Spent', 'Divya completes ₹1,800 checkout', 'Check Divya Total Spent KPI', 'Increments immediately from ₹46,000 to ₹47,800', 'e2e_new_order_updates_spent'],
    ['Appium E2E', 'High', 'Customer Spending History cards stack 1-col cleanly above order list on Android', 'Android app as Buyer -> Orders', 'Inspect summary & table', 'Real Total Spent visible immediately without extra scroll', 'appium_orders_spent'],
  ]),

  // SCR-14: Farmer Revenue Analytics (11 TCs)
  ...buildScreenCases('SCR-14', 'Farmer Revenue Analytics', 'Farmer', [
    ['Functional', 'Critical', 'Farmer Real Total Earned matches exact real order earnings (zero hardcoded ₹5.4L)', 'Signed in as Anitha Reddy', 'Open Revenue page', 'Shows exact ₹78,500 earned across 2 real orders', 'e2e_revenue_real_total'],
    ['Functional', 'Critical', 'Settled Delivered Rev counts strictly status === delivered orders', 'Signed in as Anitha Reddy', 'Inspect Settled Delivered Rev card', 'Matches delivered subset cleanly (0 delivered vs ₹64.5k transit/₹14k pending)', 'unit_revenue_delivered_subset'],
    ['Functional', 'High', 'Active Stock Listed metric matches live sum of Farmer product stocks', 'Signed in as Anitha Reddy', 'Inspect Active Stock Listed card', 'Shows 3,050 units (1,150 Chilli + 1,900 Onion)', 'unit_revenue_farmer_stock'],
    ['Functional', 'Medium', 'Real Avg Order Value equals totalSales / orderCount cleanly', 'Signed in as Karthik', 'Verify Avg Order Value KPI', '₹57,000 / 2 orders = ₹28,500 exact', 'unit_revenue_avg_order'],
    ['Functional', 'High', 'Bar chart dynamically labels farmer real ORD- IDs and rupee heights', 'On Farmer Revenue page', 'Inspect bar chart canvas', 'Renders non-empty order bar chart', 'e2e_revenue_bar_chart'],
    ['Functional', 'High', 'Crop Breakdown Doughnut sums order totals grouped by product_name', 'On Farmer Revenue page', 'Inspect crop doughnut chart', 'Displays proportion of Teja Chilli vs Onion revenue accurately', 'e2e_revenue_doughnut'],
    ['Validation', 'Medium', 'Farmer with 0 orders displays ₹0 safely without NaN division errors', 'Freshly registered Farmer', 'Open Revenue page', 'Displays ₹0 total and ₹0 average safely', 'unit_zero_order_no_nan'],
    ['Functional', 'High', 'Admin Revenue Tally total Farmers Subtotal matches sum of every Farmer Revenue page', 'Compare Admin vs all Farmers', 'Sum individual Farmer Revenue KPIs', 'Sum matches Admin Farmers Subtotal down to ₹0', 'unit_sum_farmers_matches_admin'],
    ['UI/UX', 'Medium', '4 KPI metric cards display consistent Saffron/Emerald formatting', 'On Revenue page', 'Inspect card styles', 'Proper INR comma formatting (e.g. ₹57,000)', 'e2e_revenue_formatting'],
    ['Validation', 'Low', 'No stale GST or synthetic certificate deduction figures shown', 'On Revenue page', 'Inspect text labels', 'Shows 100% Direct Farmer payout cleanly', 'e2e_revenue_direct_label'],
    ['Appium E2E', 'Medium', 'Revenue KPIs & charts resize responsively on Android screen', 'Android app More -> Revenue', 'Check charts and metrics', 'Charts scale cleanly inside 430px container', 'appium_revenue'],
  ]),

  // SCR-15: e-NAM Daily Portal & ML Price Predictor (12 TCs)
  ...buildScreenCases('SCR-15', 'e-NAM Daily Portal & ML Price Predictor', 'All', [
    ['Selenium E2E', 'Critical', 'e-NAM Sync bar displays synced status, timestamp, and e-NAM Portal link', 'Open e-NAM & ML Prices page', 'Inspect top e-NAM banner', 'Shows Sync e-NAM Daily Prices button and enam.gov.in link', 'e2e_enam_banner'],
    ['Functional', 'Critical', 'Sync e-NAM Daily Prices button refreshes daily delta rates & timestamps', 'On Market Prices page', 'Click 🔄 Sync e-NAM Daily Prices', 'Refreshes records and triggers synced success toast', 'e2e_enam_sync_click'],
    ['Unit', 'Critical', 'ML OLS Regression + EMA-7 predictor produces valid 14-day future curve', 'Call predictCropPricesML on AP Chilli history', 'Verify output array lengths & numeric fields', 'Returns 14 forecast points, R², RMSE, Confidence %, peakDay, peakPrice', 'unit_ml_forecast_math'],
    ['Unit', 'High', 'ML upper confidence band >= forecast point >= lower band for all 14 days', 'Inspect predictCropPricesML bands', 'Verify upperBand[i] >= forecastSeries[i] >= lowerBand[i]', 'Holds strictly across all 14 projected days', 'unit_ml_ci_bounds'],
    ['Unit', 'High', 'ML forecast never drops unrealistically below 85% of Govt MSP floor', 'Test low/downtrend series against MSP', 'Inspect minimum forecast value', 'Bounded cleanly >= 0.85 * mspPrice', 'unit_ml_msp_floor'],
    ['Selenium E2E', 'High', 'State dropdown switches crop ML model & charts cleanly (e.g., Andhra Pradesh -> Gujarat)', 'On Market Prices page', 'Select Gujarat in ML state selector', 'Heading updates to Unjha Cumin (Jeera A+) & chart re-renders', 'e2e_ml_state_switch'],
    ['Functional', 'High', 'Displays 4 ML prediction metrics (Today, +7d, +14d Peak, Sell/Hold Decision)', 'On Market Prices page', 'Inspect 4 ML KPI cards', 'Displays R², RMSE, Peak Est day, and Decision badge', 'e2e_ml_kpi_cards'],
    ['Functional', 'High', 'APMC Mandi filter dropdowns filter cards by State and Crop', 'On Market Prices page', 'Filter crop = Turmeric', 'Shows only Turmeric APMC mandi cards', 'e2e_mandi_crop_filter'],
    ['Functional', 'Medium', 'Set Alert button triggers target price alert toast (+5% modal)', 'On mandi card', 'Click 🔔 Alert button', 'Displays Target ₹ rate notification toast', 'e2e_mandi_alert_btn'],
    ['UI/UX', 'Medium', 'Combined Chart plots 30-day actual e-NAM + 14-day dashed ML curve + MSP floor', 'On Market Prices page', 'Inspect chart datasets', 'Plots 4 aligned datasets cleanly on shared timeline', 'e2e_ml_chart_render'],
    ['Functional', 'Medium', 'Search Crop button routes straight into Smart Search for that mandi commodity', 'On mandi card', 'Click 🔍 Search Crop', 'Opens Smart Search prefilled cleanly', 'e2e_mandi_search_btn'],
    ['Appium E2E', 'High', 'e-NAM sync button and ML prediction cards usable with one thumb on Android', 'Android app -> e-NAM/ML', 'Tap state dropdown and scroll ML cards', 'All 4 prediction cards & APMC cards scroll smoothly', 'appium_enam_ml'],
  ]),

  // SCR-16: Seasonal Demand Map (High Loot/Price/Low Price) (12 TCs)
  ...buildScreenCases('SCR-16', 'Seasonal Demand Map (High Loot / Price Zones)', 'All', [
    ['Selenium E2E', 'Critical', 'Seasonal tabs (Kharif, Rabi, Zaid) switch map markers & areas cleanly', 'Open Demand Map page', 'Click Rabi then Zaid season tabs', 'Areas list updates for Winter & Summer crops cleanly', 'e2e_demand_season_tabs'],
    ['Selenium E2E', 'Critical', 'Area Signal Filters isolate High Loot, High Prices, and Low Prices areas', 'On Demand Map', 'Click 🔥 High Loot, 📈 High Prices, 💚 Low Prices pills', 'Filters areas strictly matching selected zoneType', 'e2e_demand_zone_filters'],
    ['Functional', 'Critical', 'Right Inspector clearly displays High Loot Volume (Qtl) & Area Rate signal', 'Click area pin/card', 'Inspect right detail card', 'Displays badge (HIGH LOOT / HIGH PRICES / LOW PRICES), Qtl & ₹/Qtl', 'e2e_demand_inspector'],
    ['Functional', 'High', 'Inspector embeds Live Farm2Fork Stock available inside that selected state', 'Select Tamil Nadu or Andhra Pradesh pin', 'Check Live Farm2Fork Stock card in Inspector', 'Lists exact total units & crops in that state from real products DB', 'e2e_demand_state_stock_embed'],
    ['Functional', 'High', 'Demand SVG toggle renders interactive offline India SVG map when clicked', 'On Demand Map', 'Click Demand SVG button', 'Renders color-coded SVG pins (Amber=Loot, Rose=High Price, Emerald=Low Price)', 'e2e_demand_svg_fallback'],
    ['Validation', 'High', 'Every season (Kharif, Rabi, Zaid) contains all 3 zoneTypes (high_loot, high_price, low_price)', 'Validate SEASONAL_DEMAND_DATA', 'Inspect zoneType coverage per season', 'Kharif, Rabi, Zaid all cover high_loot, high_price, and low_price', 'unit_seasonal_zone_coverage'],
    ['Functional', 'Medium', 'Satellite vs Street map layer toggles Leaflet tile provider smoothly', 'On Demand Map', 'Click Satellite then Map button', 'Leaflet layer switches cleanly without crash', 'e2e_demand_map_layers'],
    ['Functional', 'Medium', 'Buy from Area / List Produce button routes appropriately by Buyer vs Farmer role', 'On Demand Map as Buyer vs Farmer', 'Click action button in inspector', 'Routes Buyer to Marketplace, Farmer to My Products', 'e2e_demand_role_cta'],
    ['UI/UX', 'Medium', 'Legend strip distinctly maps Amber=High Loot, Rose=High Price, Emerald=Low Price', 'On Demand Map', 'Inspect legend dots', '3 color dots and descriptions visible cleanly', 'e2e_demand_legend'],
    ['Functional', 'Medium', 'Selecting an area card updates Inspector without needing map pin click', 'On Demand Map', 'Click Warangal card in bottom/side list', 'Inspector immediately updates to Telangana Warangal Soybean/Paddy', 'e2e_demand_card_select'],
    ['Validation', 'High', 'Coordinates (lat, lng) for every hotspot lie within Indian geographical bounds', 'Check SEASONAL_DEMAND_DATA', 'Assert 6<=lat<=37 and 68<=lng<=98', 'All 18 seasonal markers sit accurately inside India', 'unit_india_geo_bounds'],
    ['Appium E2E', 'High', 'Area Signal Filters and Seasonal Demand Inspector work cleanly on Android screen', 'Android app -> Demand tab', 'Tap High Loot filter & select spot', 'Inspector displays High Loot & State Stock cleanly', 'appium_demand_map'],
  ]),

  // SCR-17: State-Wise Stocks Matrix & Shipments (11 TCs)
  ...buildScreenCases('SCR-17', 'State-Wise Stocks Matrix & Shipments', 'Admin', [
    ['Selenium E2E', 'Critical', 'State-Wise Product Stocks tab shows live stock count per Indian State', 'Signed in as Admin -> Demand & State Stocks', 'Click 📦 State-Wise Product Stocks tab', 'Shows Tamil Nadu, Andhra Pradesh, Karnataka, Telangana with exact total units', 'e2e_state_stocks_tab'],
    ['Functional', 'Critical', 'Clicking any State card renders full table of every product in that State', 'On State Stocks tab', 'Click Tamil Nadu state card', 'Table lists Turmeric 950kg, Ponni Rice 1400kg, Bananas 850dz, Broccoli 480kg', 'e2e_state_stocks_drilldown'],
    ['Unit', 'Critical', 'extractStateName normalizes abbreviations (AP->Andhra Pradesh, TN->Tamil Nadu)', 'Call extractStateName on formats', 'Test Tirupati, AP and Erode, TN and Kolar, Karnataka', 'Maps accurately to standardized Indian state names', 'unit_state_normalization'],
    ['Unit', 'Critical', 'State inventory totals equal exact sum of individual product quantities * prices', 'Inspect computePlatformAnalytics stateStocks', 'Sum product.quantity & quantity*price', 'Zero mismatch between card total and table product rows', 'unit_state_stock_math'],
    ['Functional', 'High', 'Buyer checkout decrements live State Stock count immediately', 'Order placed on TN product', 'Re-open State Stocks tab for Tamil Nadu', 'Tamil Nadu stock count drops by exact ordered qty', 'e2e_state_stock_decrements_live'],
    ['Functional', 'High', 'Farmer adding new harvest product increments State Stock immediately', 'Farmer adds new 500kg listing in TN', 'Check Admin State Stocks tab', 'Tamil Nadu productCount & totalStockUnits increment cleanly', 'e2e_farmer_add_updates_state_stock'],
    ['Functional', 'High', 'Shipment Tracker tab displays 6-node farm-to-fork cold chain timeline', 'On Supply Chain page', 'Click 🚛 Shipment Tracker tab', 'Shows status tags (DONE, ACTIVE, PENDING) with temps and E-Way bill', 'e2e_shipments_timeline'],
    ['UI/UX', 'Medium', 'Selected State summary card highlights cleanly with amber active border', 'On State Stocks tab', 'Switch between AP & KA cards', 'Active state card visually distinct', 'e2e_state_card_active'],
    ['Validation', 'Medium', 'Zero NaN values if a product has quantity 0 (out of stock)', 'Set qty=0 on mock product', 'Run computePlatformAnalytics', 'Shows 0 units and ₹0 value safely', 'unit_zero_stock_safe'],
    ['UI/UX', 'Medium', 'Stock value column displays rounded rupee total cleanly', 'On State Stocks table', 'Check Total Stock Value column', 'Formatted cleanly in Indian comma notation', 'e2e_state_value_format'],
    ['Appium E2E', 'Medium', 'State stock cards and matrix table scroll horizontally cleanly on Android', 'Android Admin -> Map/Stock -> State Stocks', 'Tap AP state card & scroll table', 'All columns accessible via touch scroll', 'appium_state_stocks'],
  ]),

  // SCR-18: Community (Kisan Chaupal) (11 TCs)
  ...buildScreenCases('SCR-18', 'Community (Kisan Chaupal)', 'Farmer', [
    ['Functional', 'High', 'Community feed renders initial South Indian farmer posts (Karthik, Anitha, Meenakshi)', 'Signed in as Farmer', 'Open Community page', 'Posts from South Indian farmers render with avatars & tags', 'e2e_community_posts'],
    ['Functional', 'High', 'Publishing new community post adds it to feed and persists in db', 'On Community page', 'Type update & click Post', 'New post appears in feed with author avatar and role', 'e2e_community_publish'],
    ['Validation', 'Medium', 'Prevents publishing blank/whitespace post with toast error', 'On Community page', 'Click Post with empty textarea', 'Displays error toast; no blank post created', 'e2e_community_empty_validation'],
    ['Functional', 'Medium', 'Like button increments likes counter and saves update', 'On Community page', 'Click 👍 Like button on post', 'Like count increments immediately by +1', 'e2e_community_like'],
    ['Functional', 'Medium', 'Trending hashtag pills filter feed posts and Clear Filter resets feed', 'On Community page', 'Click #enam / topic tag pill', 'Filters visible posts by tag cleanly', 'e2e_community_tag_filter'],
    ['Functional', 'Low', 'Training Video items trigger informative feedback cleanly', 'On Community page', 'Click Drip Irrigation Setup Guide', 'Shows notification toast cleanly', 'e2e_community_videos'],
    ['Validation', 'Medium', 'Removed legacy Dr. Suresh Patel expert tag dependency from core auth', 'Inspect community & posts', 'Verify no broken expert routes', 'All role interactions work cleanly for 3-role model', 'unit_community_3role'],
    ['UI/UX', 'Medium', 'Long post paragraphs wrap cleanly without overflowing cards', 'Desktop & Mobile', 'Check card text wrapping', 'Clean line height and readable margins', 'e2e_community_wrap'],
    ['Functional', 'Low', 'Tag Expert button triggers confirmation notification cleanly', 'On Community page', 'Click Tag Expert button', 'Shows confirmation toast', 'e2e_community_tag_btn'],
    ['Unit', 'Low', 'New post generates unique id prefix cp and accurate initials avatar', 'Inspect post builder logic', 'Verify avatar initials and role capitalize', 'Correct uppercase initials created', 'unit_post_initials'],
    ['Appium E2E', 'Medium', 'Farmer posts message & likes thread smoothly in Android mobile shell', 'Android app -> More -> Community', 'Type & tap Post', 'Keyboard dismisses cleanly and new post renders', 'appium_community'],
  ]),

  // SCR-19: Notifications Center (11 TCs)
  ...buildScreenCases('SCR-19', 'Notifications Center', 'All', [
    ['Functional', 'High', 'Displays notifications sorted cleanly with unread indicators', 'Signed in', 'Open Notifications page', 'Lists e-NAM price alert, Rain alert, Order alerts cleanly', 'e2e_notifications_list'],
    ['Functional', 'High', 'Mark all read clears unread badges globally in AppContext', 'Unread notifications > 0', 'Click Mark all read button', 'Unread counter in top header drops cleanly to 0', 'e2e_notifications_mark_all'],
    ['Functional', 'Medium', 'Clicking individual notification marks it as read', 'Unread item present', 'Click unread notification item', 'Unread dot disappears and header count decrements by 1', 'e2e_notification_click_read'],
    ['Validation', 'Medium', 'No stale Certification approval notifications remain in seed alerts', 'Check SEED_NOTIFICATIONS', 'Verify notification types/titles', 'Zero CERT- or certification texts present', 'unit_notifications_no_cert'],
    ['UI/UX', 'Medium', 'Alert type badges (AI, Order, Weather, Price) visually distinguished', 'On Notifications page', 'Inspect notification rows', 'Clear emoji icons and timestamps render per alert', 'e2e_notifications_icons'],
    ['Functional', 'Low', 'Empty/All-read state renders cleanly with zero console errors', 'Mark all read', 'Inspect Notifications page', 'Clean UI with zero JS exceptions', 'e2e_notifications_all_read'],
    ['Unit', 'Medium', 'Notifications mapper handles both description and desc aliases across Supabase/local', 'Inspect db.ts mapper', 'Test notification row mapping', 'Maps description <-> desc accurately', 'unit_db_notif_mapper'],
    ['Functional', 'Medium', 'Header bell icon routes cleanly to Notifications screen across roles', 'Logged in as Buyer or Farmer', 'Click 🔔 header bell', 'Opens Notifications page immediately', 'e2e_header_bell_nav'],
    ['Validation', 'Low', 'Unread state persists cleanly inside localStorage db', 'Mark read & refresh db.getAll', 'Verify unread=false persisted', 'Persisted cleanly in ash_v4_db_notifications', 'unit_notif_persist'],
    ['UI/UX', 'Medium', 'Notifications layout adapts cleanly inside 430px mobile view', 'Mobile UI active', 'Open Bell icon', 'Timestamps and descriptions wrap cleanly', 'e2e_notifications_mobile'],
    ['Appium E2E', 'Medium', 'User taps notification bell in Android header and clears unread count', 'Android app active', 'Tap 🔔 -> tap notification', 'Unread count updates in topbar', 'appium_notifications'],
  ]),

  // SCR-20: Admin Database Studio (11 TCs)
  ...buildScreenCases('SCR-20', 'Admin Database Studio (Supabase & Backup)', 'Admin', [
    ['Validation', 'Critical', 'Inaccessible to Farmer and Buyer in navigation and URL state', 'Sign in as Farmer & Buyer', 'Verify navigateTo(database) rejected', 'Farmer/Buyer blocked from accessing DatabaseStudioPage', 'e2e_db_hidden_non_admin'],
    ['Functional', 'High', 'Visible and operational when signed in as Admin (Sai Reddy)', 'Signed in as Admin', 'Open DatabaseStudioPage directly', 'Renders Supabase connector & table inspector cleanly', 'e2e_db_admin_access'],
    ['Functional', 'High', 'Pre-fills user Supabase project URL (wfdnopywcyaxunbjnwah.supabase.co)', 'Admin opens Database Studio', 'Inspect URL input value', 'Contains configured project URL cleanly', 'e2e_db_prefilled_url'],
    ['Validation', 'High', 'Rejects invalid non-https Supabase URL or short Anon key before saving', 'On Database Studio', 'Submit http://bad or short key', 'Shows validation toast error', 'e2e_db_validate_creds'],
    ['Functional', 'High', 'Table switcher previews all active tables (users, products, orders, market_prices)', 'On Database Studio', 'Click Orders table button', 'Table displays live order rows accurately', 'e2e_db_table_switch'],
    ['Functional', 'Medium', 'Table search box filters JSON rows in real time', 'On Database Studio', 'Search Anitha in DB table search', 'Shows strictly matching rows cleanly', 'e2e_db_table_search'],
    ['Functional', 'Medium', 'Export JSON snapshot triggers valid backup download cleanly', 'On Database Studio', 'Verify exportSnapshot() output', 'Produces valid JSON containing all 9 tables', 'unit_db_export_snapshot'],
    ['Validation', 'Medium', 'Import JSON rejects malformed backup payloads cleanly', 'Pass broken JSON to importSnapshot', 'Verify result.success === false', 'Rejects invalid JSON without corrupting local DB', 'unit_db_import_validation'],
    ['Unit', 'High', 'Seed versioning (SEED_VERSION) auto-migrates stale localStorage cleanly', 'Set old/missing ash_v4_seed_version', 'Call initLocalDatabase()', 'Refreshes cleanly to South Indian tallied dataset', 'unit_db_seed_migration'],
    ['Validation', 'Medium', 'Supabase schema.sql defines all core tables, RLS policies, and indexes', 'Read supabase/schema.sql', 'Verify tables users, farms, products, orders, market_prices', 'No certificates table; complete valid SQL DDL', 'unit_sql_schema_check'],
    ['Appium E2E', 'Medium', 'Admin table switcher scrolls horizontally cleanly in mobile view if accessed', 'Android Admin view', 'Inspect table overflow-x wrapper', 'Responsive table wrapper prevents layout breaking', 'appium_db_scroll'],
  ]),

  // SCR-21: Admin Manage Farmers (12 TCs)
  ...buildScreenCases('SCR-21', 'Admin Manage Farmers (Details & Block/Unblock)', 'Admin', [
    ['Selenium E2E', 'Critical', 'Lists all 6 registered South Indian farmers with real revenue & stock', 'Signed in as Sai Reddy Admin', 'Open Manage Farmers page', 'All 6 farmers listed with live stock & revenue totals', 'e2e_manage_farmers_list'],
    ['Selenium E2E', 'Critical', 'Clicking a Farmer name opens rich Farmer Detail Modal with real farm/order info', 'On Manage Farmers page', 'Click Karthik Subramanian name', 'Modal displays phone, email, land size, soil, irrigation, products & real orders', 'e2e_farmer_detail_modal'],
    ['Functional', 'High', 'Farmer Detail Modal listed products match exact live stock counts', 'Karthik detail modal open', 'Inspect Listed Products & Stock list', 'Shows Organic Turmeric & Bananas with live remaining stock', 'e2e_farmer_modal_products'],
    ['Functional', 'High', 'Farmer Detail Modal order list sums identically to Real Revenue box', 'Farmer modal open', 'Verify Real Revenue vs order items sum', 'Sum of modal orders equals header Real Revenue ₹', 'e2e_farmer_modal_sum'],
    ['Selenium E2E', 'Critical', 'Admin Block button immediately toggles Farmer to Blocked status', 'On Manage Farmers page', 'Click Block on Venkatesh Gowda', 'Status badge changes from ✅ Active to 🚫 Blocked', 'e2e_block_farmer'],
    ['Selenium E2E', 'Critical', 'Blocked Farmer cannot sign back in until Admin clicks Unblock', 'Venkatesh blocked', 'Log out and attempt sign in as venkatesh', 'Login blocked with Administrator block notice', 'e2e_blocked_farmer_cant_login'],
    ['Selenium E2E', 'High', 'Admin Unblock button restores Farmer login and marketplace visibility', 'Venkatesh blocked', 'Admin clicks Unblock on Venkatesh', 'Status flips back to ✅ Active and login succeeds again', 'e2e_unblock_farmer'],
    ['Functional', 'High', 'Header Total Earned equals exact Farmers Subtotal on Analytics tally', 'On Manage Farmers page', 'Inspect top right Total Earned', 'Equals ₹3,68,900 (or live updated sum)', 'e2e_farmers_header_total'],
    ['Validation', 'Medium', 'Admin cannot accidentally block themselves (Admin absent from Manage Farmers)', 'Check Manage Farmers rows', 'Verify Sai Reddy Admin not listed', 'Admin row excluded from blockable farmer list', 'e2e_admin_excluded_from_farmers'],
    ['UI/UX', 'Medium', 'Farmer names styled as clear clickable underlined links', 'On Manage Farmers table', 'Inspect name button styling', 'Distinct indigo/underline styling signals clickability', 'e2e_farmer_link_ui'],
    ['Validation', 'High', 'Blocked status persists cleanly in localStorage/Supabase across reload', 'Block farmer -> inspect db users', 'Verify is_active === false saved', 'Persists accurately across page refresh', 'unit_block_persists'],
    ['Appium E2E', 'High', 'Admin taps Farmer name & Block button cleanly inside Android screen', 'Android app as Admin -> Farmers', 'Tap Anitha Reddy -> inspect modal -> Close', 'Modal scrollable and action buttons easy to tap', 'appium_manage_farmers'],
  ]),

  // SCR-22: Admin Manage Buyers (12 TCs)
  ...buildScreenCases('SCR-22', 'Admin Manage Buyers (Spend & Block/Unblock)', 'Admin', [
    ['Selenium E2E', 'Critical', 'Lists all 5 registered South Indian buyers with company, orders & real spend', 'Signed in as Admin', 'Open Manage Buyers page', 'All 5 South Indian buyers shown with real Total Spent', 'e2e_manage_buyers_list'],
    ['Selenium E2E', 'Critical', 'Clicking any Buyer name opens Buyer Detail Modal with full spending history', 'On Manage Buyers page', 'Click Divya Krishnan name', 'Modal displays Dakshin Organics Retail, phone, email & full ORD- spend history', 'e2e_buyer_detail_modal'],
    ['Functional', 'High', 'Buyer Detail Modal order history amounts sum strictly to Real Total Spent', 'Harishankar Nair modal open', 'Sum order amounts inside modal', '₹45,000 + ₹64,500 = ₹1,09,500 exact', 'e2e_buyer_modal_sum'],
    ['Selenium E2E', 'Critical', 'Admin Block button sets Buyer is_active=false and updates badge', 'On Manage Buyers page', 'Click Block on Praveen Kumar Reddy', 'Badge flips to 🚫 Blocked immediately', 'e2e_block_buyer'],
    ['Selenium E2E', 'Critical', 'Blocked Buyer cannot log in via password OR Google Sign-In', 'Praveen blocked', 'Attempt login as praveen', 'Rejected with Admin block error toast', 'e2e_blocked_buyer_cant_login'],
    ['Selenium E2E', 'High', 'Admin Unblock restores Blocked Buyer access immediately', 'Praveen blocked', 'Click Unblock on Praveen', 'Status returns to ✅ Active cleanly', 'e2e_unblock_buyer'],
    ['Functional', 'High', 'Header Total Buyers Spent matches Farmers Total Revenue (100% Tally)', 'On Manage Buyers page', 'Verify top right total', 'Matches Farmers Total Earned down to ₹0', 'e2e_buyers_header_total'],
    ['Functional', 'Medium', 'Delivered Lots count in Buyer Detail Modal matches status === delivered orders', 'Open any Buyer modal', 'Check Delivered Lots metric', 'Exact delivered count shown accurately', 'unit_buyer_delivered_metric'],
    ['UI/UX', 'Medium', 'Buyer names visibly styled as clickable links in sky-blue/amber hover', 'On Manage Buyers table', 'Inspect link visual cue', 'Underlined sky text invites click', 'e2e_buyer_link_ui'],
    ['Validation', 'High', 'New Buyer registration adds new row immediately into Admin Manage Buyers', 'Register new buyer in AuthScreen', 'Sign in as Admin -> Manage Buyers', 'New Buyer visible immediately with ₹0 initial spend', 'e2e_new_buyer_in_admin'],
    ['Validation', 'Medium', 'Zero synthetic mock buyers (e.g. Arun Kumar / AgriTrade) remain anywhere', 'On Manage Buyers', 'Verify exact South Indian names', 'All rows come from real DB users', 'e2e_no_mock_buyers'],
    ['Appium E2E', 'High', 'Admin taps Buyer name, inspects Spend History, and toggles Block on Android', 'Android app as Admin -> More -> Buyers', 'Tap Buyer name & toggle Block', 'Detail sheet and toast confirm action cleanly', 'appium_manage_buyers'],
  ]),

  // SCR-23: Admin Revenue Tally & Reports Export (12 TCs)
  ...buildScreenCases('SCR-23', 'Admin Revenue Tally & Reports Export', 'Admin', [
    ['Selenium E2E', 'Critical', 'Master Tally Banner displays ✓ LEDGER 100% TALLIED (₹0 VARIANCE)', 'Signed in as Admin', 'Open Analytics / Revenue Tally page', 'Banner displays exact matching Farmers, Buyers & Orders totals', 'e2e_analytics_tally_banner'],
    ['Selenium E2E', 'Critical', 'Separate Farmers Revenue table & Buyers Spending table both balance cleanly', 'On Revenue Tally page', 'Inspect Farmers Subtotal vs Buyers Subtotal rows', 'Farmers Subtotal === Buyers Subtotal === Orders Master Sum', 'e2e_analytics_split_tables'],
    ['Unit', 'Critical', 'Tally invariant holds across randomized batch of 50 multi-farmer/multi-buyer orders', 'Generate 50 random orders', 'Run computePlatformAnalytics', 'tallyDifference === 0 and isTallied === true', 'unit_tally_50_random_orders'],
    ['Functional', 'High', 'Re-renders live charts showing Farmer-Wise Revenue and Buyer-Wise Spending', 'On Revenue Tally page', 'Inspect both bar charts', 'Both charts plot all 6 farmers and 5 buyers cleanly', 'e2e_analytics_charts'],
    ['Functional', 'High', 'Inspect All links jump directly to Manage Farmers & Manage Buyers', 'On Revenue Tally page', 'Click Inspect All -> on either card', 'Routes to ManageFarmersPage or ManageBuyersPage cleanly', 'e2e_analytics_inspect_links'],
    ['Functional', 'High', 'Blocked status badges shown cleanly inside both separated tally tables', '1 farmer blocked', 'View Separated Tables', 'Blocked badge visible beside historical tallied earnings', 'e2e_analytics_blocked_badge'],
    ['Functional', 'High', 'Reports page displays exact real tally header before export buttons', 'Admin opens Reports page', 'Check Verified Ledger Export strip', 'Displays real Farmers Revenue & Buyers Spend sums', 'e2e_reports_tally_header'],
    ['Functional', 'Medium', 'CSV Ledger Export formats Farmer rows, Buyer rows, and TALLY_CHECK cleanly', 'Verify exportCsvTally builder logic', 'Run analytics CSV format check', 'Outputs valid comma-separated rows + TALLY_CHECK line', 'unit_csv_report_format'],
    ['Validation', 'Critical', 'Historical orders from blocked users stay included so financial books never un-tally', 'Block a farmer/buyer', 'Check Analytics Tally Difference', 'Difference remains ₹0 (historical financial integrity preserved)', 'unit_blocked_user_financial_integrity'],
    ['UI/UX', 'Medium', 'Two separated revenue tables sit side-by-side on lg desktop and stack on mobile', 'Check grid-cols-1 lg:grid-cols-2', 'Inspect responsive layout', 'No cramped column overflow on either screen size', 'e2e_analytics_responsive'],
    ['Validation', 'Medium', 'Zero fake Certificates revenue categories remain on Analytics page', 'On Revenue Tally page', 'Search text for Certificates', 'Completely removed across charts & tables', 'e2e_analytics_no_certs'],
    ['Appium E2E', 'High', 'Admin checks Master Tally Banner and side-by-side ledger tables on Android', 'Android app as Admin -> Tally', 'Scroll through Tally banner & split tables', 'All rupee totals legible with zero clipping', 'appium_analytics_tally'],
  ]),

  // SCR-24: Mobile App Shell, Capacitor APK & Baseline Load Performance (13 TCs)
  ...buildScreenCases('SCR-24', 'Mobile Shell, APK & Baseline Load Performance', 'System', [
    ['Functional', 'Critical', 'Standalone Farm2Fork_Mobile_App.html boots with __FARM2FORK_MOBILE_SHELL__ = true', 'Open standalone mobile HTML', 'Evaluate window.__FARM2FORK_MOBILE_SHELL__', 'Returns true and mounts dedicated 430px Mobile App shell', 'e2e_mobile_html_flag'],
    ['Functional', 'Critical', 'Standalone Farm2Fork_App.html boots cleanly via file:// & HTTP preview', 'Build standalone HTML', 'Check bundle size and root mount', 'Zero console errors; root mounts AuthScreen cleanly', 'e2e_web_html_valid'],
    ['Unit', 'Critical', 'Capacitor native config sets appId=in.farm2fork.app and appName=Farm2Fork', 'Read capacitor.config.ts & strings.xml', 'Verify native Android & iOS identifiers', 'Matches in.farm2fork.app and Farm2Fork consistently', 'unit_capacitor_branding'],
    ['Unit', 'High', 'Android APK artifact Farm2Fork.apk exists and passes ZIP/APK header check', 'Inspect Farm2Fork.apk in workspace', 'Verify PK header & size > 1MB', 'Valid Android APK binary (7.68 MB) ready for install', 'unit_apk_binary_valid'],
    ['Load/Performance', 'Critical', '100 Virtual Users Baseline Load Test sustains 1 continuous minute (>=60s)', 'Start Vite production preview server', 'Run 100 concurrent virtual users for 60 seconds', 'Completes full 60s window with 0 fatal connection crashes', 'load_100vu_duration'],
    ['Load/Performance', 'Critical', 'Baseline Load Test achieves >= 100 Requests/sec (RPS) throughput cleanly', '100 VUs x 60s load test', 'Measure totalRequests / elapsedSeconds', 'RPS meets/exceeds high-throughput baseline target', 'load_100vu_rps'],
    ['Load/Performance', 'Critical', 'Average response time under 100 concurrent VUs stays below 500ms', '100 VUs x 60s load test', 'Compute mean latency across all requests', 'Average response time remains fast (<500ms)', 'load_100vu_avg_ms'],
    ['Load/Performance', 'High', 'Maximum / P95 response time stays bounded under 2000ms without timeouts', '100 VUs x 60s load test', 'Compute max & P95 latencies', 'Zero HTTP 5xx errors and controlled tail latency', 'load_100vu_max_ms'],
    ['UI/UX', 'High', 'Profile QR card encodes real FARM2FORK identity string and real earned/spent KPI', 'Open ProfilePage', 'Inspect KPI & QR SVG', 'Displays exact live Earned/Spent matching Analytics', 'e2e_profile_real_kpi'],
    ['Appium E2E', 'Critical', 'Android APK launches MainActivity natively without opening Chrome/Edge browser', 'Appium session on Android device/emulator', 'Start app in.farm2fork.app', 'WebView MainActivity renders AuthScreen natively inside standalone app', 'appium_native_launch'],
    ['Appium E2E', 'Critical', 'End-to-End Mobile Buyer Journey (Login -> Market -> Cart -> Order -> Spend History)', 'Appium Android E2E run', 'Execute full Buyer purchase touch flow', 'Cart checkout succeeds and updates real Spend History', 'appium_buyer_e2e'],
    ['Appium E2E', 'Critical', 'End-to-End Mobile Admin Journey (Sai Reddy Login -> Block User -> Check Tally)', 'Appium Android E2E run', 'Execute Admin touch flow', 'Admin inspects Farmer detail, toggles Block, checks ₹0 Tally', 'appium_admin_e2e'],
    ['Appium E2E', 'High', 'End-to-End Mobile Farmer Journey (Login -> e-NAM ML -> Seasonal Demand Map)', 'Appium Android E2E run', 'Execute Farmer touch flow', 'e-NAM syncs daily rates & ML predicts 14d forecast on phone', 'appium_farmer_e2e'],
  ]),
];

export const TEST_CASES = RAW_CASES.map((tc, idx) => ({
  id: `TC-${String(idx + 1).padStart(3, '0')}`,
  ...tc,
}));
