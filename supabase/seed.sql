-- ============================================================
-- Farm2Fork — South Indian Accounts & Tallied Seed Data
-- Run AFTER schema.sql in Supabase Dashboard -> SQL Editor
-- ============================================================

-- 1. USERS (6 South Indian Farmers, 5 South Indian Buyers, 1 Admin: Sai Reddy)
INSERT INTO public.users (id, farmer_id, username, password, name, email, mobile, role, state, district, farm_name, company, land_size, primary_crop, avatar, avatar_color, total_sales, verified, is_active)
VALUES
  ('f-karthik-001', 'F-202601', 'karthik', 'farmer123', 'Karthik Subramanian', 'karthik.subramanian@farm2fork.in', '+91 9842112233', 'farmer', 'Tamil Nadu', 'Erode', 'Cauvery Turmeric & Banana Estate', NULL, '18.5 Acres', 'Organic Finger Turmeric & Banana', 'KS', '#6366f1', 57000, TRUE, TRUE),
  ('f-lakshmi-002', 'F-202602', 'lakshmi', 'farmer123', 'Lakshmi Narayanan', 'lakshmi.narayanan@farm2fork.in', '+91 9440556677', 'farmer', 'Andhra Pradesh', 'Tirupati', 'Swarnamukhi Precision Agro Farm', NULL, '24.0 Acres', 'Royal Basmati Rice & Banganapalle Mango', 'LN', '#4f46e5', 75000, TRUE, TRUE),
  ('f-venkatesh-003', 'F-202603', 'venkatesh', 'farmer123', 'Venkatesh Gowda', 'venkatesh.gowda@farm2fork.in', '+91 9901234567', 'farmer', 'Karnataka', 'Kolar', 'Nandi Hills Polyhouse Ventures', NULL, '14.0 Acres', 'Hybrid Tomatoes & Bell Peppers', 'VG', '#7c3aed', 30000, TRUE, TRUE),
  ('f-anitha-004', 'F-202604', 'anitha', 'farmer123', 'Anitha Reddy', 'anitha.reddy@farm2fork.in', '+91 9491778899', 'farmer', 'Andhra Pradesh', 'Guntur', 'Krishna Delta Spice Farms', NULL, '21.0 Acres', 'Guntur Teja Red Chilli & Bengal Gram', 'AR', '#6366f1', 78500, TRUE, TRUE),
  ('f-srinivas-005', 'F-202605', 'srinivas', 'farmer123', 'Srinivas Rao', 'srinivas.rao@farm2fork.in', '+91 9848332211', 'farmer', 'Telangana', 'Warangal', 'Kakatiya Organic Collective', NULL, '16.5 Acres', 'Long-Grain Paddy & Yellow Soybean', 'SR', '#4338ca', 78400, TRUE, TRUE),
  ('f-meenakshi-006', 'F-202606', 'meenakshi', 'farmer123', 'Meenakshi Sundaram', 'meenakshi.sundaram@farm2fork.in', '+91 9789445566', 'farmer', 'Tamil Nadu', 'Coimbatore', 'Nilgiri Foothills Fresh Agro', NULL, '12.0 Acres', 'Ponni Rice & Exotic Broccoli', 'MS', '#5b21b6', 50000, TRUE, TRUE),
  ('b-divya-001', 'B-202601', 'divya', 'buyer123', 'Divya Krishnan', 'divya.krishnan@farm2fork.in', '+91 9980112233', 'buyer', 'Karnataka', 'Bengaluru', NULL, 'Dakshin Organics Retail Ltd', NULL, NULL, 'DK', '#0ea5e9', 0, TRUE, TRUE),
  ('b-aravindhan-002', 'B-202602', 'aravindhan', 'buyer123', 'Aravindhan Raj', 'aravindhan.raj@farm2fork.in', '+91 9840998877', 'buyer', 'Tamil Nadu', 'Chennai', NULL, 'Cauvery Fresh Foods Pvt Ltd', NULL, NULL, 'AR', '#0284c7', 0, TRUE, TRUE),
  ('b-harishankar-003', 'B-202603', 'harishankar', 'buyer123', 'Harishankar Nair', 'harishankar.nair@farm2fork.in', '+91 9447113355', 'buyer', 'Kerala', 'Kochi', NULL, 'Malabar Spice Exports', NULL, NULL, 'HN', '#0369a1', 0, TRUE, TRUE),
  ('b-padmavathi-004', 'B-202604', 'padmavathi', 'buyer123', 'Padmavathi Devi', 'padmavathi.devi@farm2fork.in', '+91 9866224466', 'buyer', 'Andhra Pradesh', 'Vijayawada', NULL, 'Godavari Supermarts Chain', NULL, NULL, 'PD', '#06b6d4', 0, TRUE, TRUE),
  ('b-praveen-005', 'B-202605', 'praveen', 'buyer123', 'Praveen Kumar Reddy', 'praveen.reddy@farm2fork.in', '+91 9912335577', 'buyer', 'Telangana', 'Hyderabad', NULL, 'Deccan Agro Wholesale Hub', NULL, NULL, 'PR', '#0ea5e9', 0, TRUE, TRUE),
  ('admin-saireddy-001', 'A-00001', 'Sai Reddy', 'Saireddy@720', 'Sai Reddy', 'sai.reddy@farm2fork.in', '+91 9000000720', 'admin', 'Andhra Pradesh', 'Tirupati', NULL, NULL, NULL, NULL, 'SR', '#d97706', 0, TRUE, TRUE)
ON CONFLICT (id) DO NOTHING;

-- 2. SAMPLE ORDERS (Sum of Farmer Earnings = Rs 3,68,900 = Sum of Buyer Spending)
INSERT INTO public.orders (id, order_id, product_name, farmer, buyer, buyer_id, quantity, total_amount, status, status_label, order_date, payment, delivery_address)
VALUES
  ('ORD-20261201', 'ORD-20261201', 'Organic Turmeric Finger', 'Karthik Subramanian', 'Harishankar Nair', 'b-harishankar-003', '250 kg', 45000, 'delivered', 'Delivered ✅', '04 Dec 2026', 'Paid (NPCI UPI)', 'Malabar Spice Exports, Kochi, Kerala'),
  ('ORD-20261202', 'ORD-20261202', 'Guntur Teja Red Chilli', 'Anitha Reddy', 'Harishankar Nair', 'b-harishankar-003', '300 kg', 64500, 'in_transit', 'In Transit 🚛', '07 Dec 2026', 'Paid (NEFT RTGS)', 'Malabar Spice Exports, Kochi, Kerala'),
  ('ORD-20261203', 'ORD-20261203', 'Fresh Hybrid Tomatoes', 'Venkatesh Gowda', 'Divya Krishnan', 'b-divya-001', '600 kg', 15000, 'delivered', 'Delivered ✅', '02 Dec 2026', 'Paid (UPI)', 'Dakshin Organics Hub, Bengaluru, Karnataka'),
  ('ORD-20261204', 'ORD-20261204', 'Tricolor Bell Peppers (Capsicum)', 'Venkatesh Gowda', 'Divya Krishnan', 'b-divya-001', '250 kg', 15000, 'confirmed', 'Packaging 📦', '08 Dec 2026', 'Paid (Corporate Card)', 'Dakshin Organics Hub, Bengaluru, Karnataka'),
  ('ORD-20261205', 'ORD-20261205', 'Royal Basmati Rice (Pusa 1121)', 'Lakshmi Narayanan', 'Padmavathi Devi', 'b-padmavathi-004', '400 kg', 48000, 'delivered', 'Delivered ✅', '03 Dec 2026', 'Paid (NEFT)', 'Godavari Supermarts DC, Vijayawada, AP'),
  ('ORD-20261206', 'ORD-20261206', 'Banganapalle GI Mangoes', 'Lakshmi Narayanan', 'Aravindhan Raj', 'b-aravindhan-002', '60 dozen', 27000, 'in_transit', 'In Transit 🚛', '09 Dec 2026', 'Paid (UPI)', 'Cauvery Fresh Foods, Chennai, Tamil Nadu'),
  ('ORD-20261207', 'ORD-20261207', 'Organic Ponni Rice', 'Meenakshi Sundaram', 'Aravindhan Raj', 'b-aravindhan-002', '500 kg', 34000, 'delivered', 'Delivered ✅', '01 Dec 2026', 'Paid (NetBanking)', 'Cauvery Fresh Foods, Chennai, Tamil Nadu'),
  ('ORD-20261208', 'ORD-20261208', 'Ooty Exotic Broccoli', 'Meenakshi Sundaram', 'Divya Krishnan', 'b-divya-001', '200 kg', 16000, 'delivered', 'Delivered ✅', '06 Dec 2026', 'Paid (UPI)', 'Dakshin Organics Hub, Bengaluru, Karnataka'),
  ('ORD-20261209', 'ORD-20261209', 'Sona Masoori Raw Paddy', 'Srinivas Rao', 'Praveen Kumar Reddy', 'b-praveen-005', '700 kg', 39200, 'delivered', 'Delivered ✅', '05 Dec 2026', 'Paid (RTGS)', 'Deccan Agro Wholesale, Hyderabad, Telangana'),
  ('ORD-20261210', 'ORD-20261210', 'Kakatiya Yellow Soybean', 'Srinivas Rao', 'Praveen Kumar Reddy', 'b-praveen-005', '800 kg', 39200, 'confirmed', 'Confirmed 📦', '10 Dec 2026', 'Paid (UPI)', 'Deccan Agro Wholesale, Hyderabad, Telangana'),
  ('ORD-20261211', 'ORD-20261211', 'Robusta Cavendish Bananas', 'Karthik Subramanian', 'Aravindhan Raj', 'b-aravindhan-002', '300 dozen', 12000, 'delivered', 'Delivered ✅', '08 Dec 2026', 'Paid (UPI)', 'Cauvery Fresh Foods, Chennai, Tamil Nadu'),
  ('ORD-20261212', 'ORD-20261212', 'Kurnool & Nashik Storage Onion', 'Anitha Reddy', 'Padmavathi Devi', 'b-padmavathi-004', '500 kg', 14000, 'pending', 'Scheduled 🚛', '11 Dec 2026', 'Escrow Confirmed', 'Godavari Supermarts DC, Vijayawada, AP')
ON CONFLICT (id) DO NOTHING;
