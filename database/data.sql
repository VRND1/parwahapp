SET session_replication_role = replica;

--
-- PostgreSQL database dump
--

\restrict vN3MGK323fVskCz836eOocdGw0uF3loBUyEIl0gadjj0p3hqWjSn2wLUKIu9Xhq

-- Dumped from database version 17.6
-- Dumped by pg_dump version 17.6

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Data for Name: audit_log_entries; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--



--
-- Data for Name: flow_state; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--



--
-- Data for Name: users; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--

INSERT INTO "auth"."users" ("instance_id", "id", "aud", "role", "email", "encrypted_password", "email_confirmed_at", "invited_at", "confirmation_token", "confirmation_sent_at", "recovery_token", "recovery_sent_at", "email_change_token_new", "email_change", "email_change_sent_at", "last_sign_in_at", "raw_app_meta_data", "raw_user_meta_data", "is_super_admin", "created_at", "updated_at", "phone", "phone_confirmed_at", "phone_change", "phone_change_token", "phone_change_sent_at", "email_change_token_current", "email_change_confirm_status", "banned_until", "reauthentication_token", "reauthentication_sent_at", "is_sso_user", "deleted_at", "is_anonymous") VALUES
	('00000000-0000-0000-0000-000000000000', '35655918-793c-464e-a7c7-dbce5e31b586', 'authenticated', 'authenticated', 'chintu123@gmail.com', '$2a$10$CnrAfrinf/i797p3sSwpke83iEXoBA7RqYzfi1i4YAdm1F8iJQh12', '2025-12-16 08:03:23.561712+00', NULL, '', NULL, '', NULL, '', '', NULL, '2026-01-20 05:24:03.530353+00', '{"provider": "email", "providers": ["email"]}', '{"sub": "35655918-793c-464e-a7c7-dbce5e31b586", "name": "Chintu", "email": "chintu123@gmail.com", "email_verified": true, "phone_verified": false}', NULL, '2025-12-16 08:03:23.532826+00', '2026-01-20 05:24:03.53392+00', NULL, NULL, '', '', NULL, '', 0, NULL, '', NULL, false, NULL, false),
	('00000000-0000-0000-0000-000000000000', 'e6327c2d-46b0-43d9-af90-55ec999837e9', 'authenticated', 'authenticated', 'bharath123@gmail.com', '$2a$10$exBRP3L/ggVmP2mvhYmnzOE7wuFAtA/5SVABB5pqzZ95kmrfxo1GK', '2025-12-23 11:45:09.88589+00', NULL, '', NULL, '', NULL, '', '', NULL, '2026-01-20 05:24:54.988038+00', '{"provider": "email", "providers": ["email"]}', '{"sub": "e6327c2d-46b0-43d9-af90-55ec999837e9", "name": "bharath", "email": "bharath123@gmail.com", "email_verified": true, "phone_verified": false}', NULL, '2025-12-23 11:45:09.837045+00', '2026-01-20 05:24:54.991608+00', NULL, NULL, '', '', NULL, '', 0, NULL, '', NULL, false, NULL, false),
	('00000000-0000-0000-0000-000000000000', 'fd13ec5f-f3be-4660-a946-fa62be29088e', 'authenticated', 'authenticated', 'akhil123@gmail.com', '$2a$10$ARjkWrg1M6CkOwesjnl/R.o/P9zugfFA02G.NFZBHMcpiTYZKAcQ2', '2025-12-17 09:49:31.758656+00', NULL, '', NULL, '', NULL, '', '', NULL, '2026-01-20 05:27:16.74358+00', '{"provider": "email", "providers": ["email"]}', '{"sub": "fd13ec5f-f3be-4660-a946-fa62be29088e", "name": "Akhil", "email": "akhil123@gmail.com", "email_verified": true, "phone_verified": false}', NULL, '2025-12-17 09:49:31.727784+00', '2026-01-20 05:27:16.754846+00', NULL, NULL, '', '', NULL, '', 0, NULL, '', NULL, false, NULL, false),
	('00000000-0000-0000-0000-000000000000', '655cefcb-e9a6-4cb0-b54e-35dae12ca0ec', 'authenticated', 'authenticated', 'yash1234@gmail.com', '$2a$10$UDgRdMhZ4YAf0KFg8KBw5u0K8SV5qip.SKRn.D2jujw7a3KF6TCMC', '2025-12-16 12:04:45.281724+00', NULL, '', NULL, '', NULL, '', '', NULL, '2026-01-20 05:33:20.723877+00', '{"provider": "email", "providers": ["email"]}', '{"sub": "655cefcb-e9a6-4cb0-b54e-35dae12ca0ec", "name": "yash", "email": "yash1234@gmail.com", "email_verified": true, "phone_verified": false}', NULL, '2025-12-16 12:04:45.2347+00', '2026-01-20 05:33:20.727909+00', NULL, NULL, '', '', NULL, '', 0, NULL, '', NULL, false, NULL, false),
	('00000000-0000-0000-0000-000000000000', '242ade62-9982-47a8-9d1f-51ec1a9637a6', 'authenticated', 'authenticated', '20d41a6216@gmail.com', '$2a$10$zpLCWr.bediQlTwaH3lKh.Jdkmy/fCn68LgAgOdkCtFVhejP3JO2a', '2026-01-20 06:24:37.625572+00', '2026-01-20 06:24:17.234425+00', '', NULL, '', NULL, '', '', NULL, '2026-01-20 06:24:37.65365+00', '{"provider": "email", "providers": ["email"]}', '{"email_verified": true}', NULL, '2026-01-20 06:24:17.229138+00', '2026-01-20 06:25:05.343372+00', NULL, NULL, '', '', NULL, '', 0, NULL, '', NULL, false, NULL, false),
	('00000000-0000-0000-0000-000000000000', 'ab88358a-388b-4c91-8ec6-c925db4600ff', 'authenticated', 'authenticated', 'joshna123@gmail.com', '$2a$10$.wsvgPtgyAVXYAWUcXUZruQ15PxN4rF74LbwJzfRf4.hGKVQqOB9q', '2026-02-10 07:23:45.320519+00', NULL, '', NULL, '', NULL, '', '', NULL, '2026-02-10 09:08:33.274214+00', '{"provider": "email", "providers": ["email"]}', '{"name": "joshna Reddy", "is_customer": true, "customer_level": "cf", "email_verified": true}', NULL, '2026-02-10 07:23:45.261049+00', '2026-02-10 09:08:33.295325+00', NULL, NULL, '', '', NULL, '', 0, NULL, '', NULL, false, NULL, false),
	('00000000-0000-0000-0000-000000000000', '507ffe10-d495-44de-95d4-6a85d426e955', 'authenticated', 'authenticated', 'lucky123@gmail.com', '$2a$10$1X7JSCOM3FqTinNWnZmG.eqzjYon/2u9rwLXktG5ZHnwHAJxKNTM2', '2025-12-12 11:56:01.036998+00', NULL, '', NULL, 'f1863abaf1d6eebac5840f522ab5c4680aa8afe71955f190b6c2baa9', '2025-12-13 11:34:05.057823+00', '', '', NULL, '2026-02-09 10:03:17.27455+00', '{"provider": "email", "providers": ["email"]}', '{"email_verified": true}', NULL, '2025-12-12 11:56:01.013671+00', '2026-02-10 07:09:53.099961+00', NULL, NULL, '', '', NULL, '', 0, NULL, '', NULL, false, NULL, false);


--
-- Data for Name: identities; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--

INSERT INTO "auth"."identities" ("provider_id", "user_id", "identity_data", "provider", "last_sign_in_at", "created_at", "updated_at", "id") VALUES
	('507ffe10-d495-44de-95d4-6a85d426e955', '507ffe10-d495-44de-95d4-6a85d426e955', '{"sub": "507ffe10-d495-44de-95d4-6a85d426e955", "email": "lucky123@gmail.com", "email_verified": false, "phone_verified": false}', 'email', '2025-12-12 11:56:01.025618+00', '2025-12-12 11:56:01.025681+00', '2025-12-12 11:56:01.025681+00', 'b20ca845-d422-49d7-88da-ff5198dbfa69'),
	('35655918-793c-464e-a7c7-dbce5e31b586', '35655918-793c-464e-a7c7-dbce5e31b586', '{"sub": "35655918-793c-464e-a7c7-dbce5e31b586", "name": "Chintu", "email": "chintu123@gmail.com", "email_verified": false, "phone_verified": false}', 'email', '2025-12-16 08:03:23.554533+00', '2025-12-16 08:03:23.554586+00', '2025-12-16 08:03:23.554586+00', 'cf256e59-300c-4565-afc9-64846c921850'),
	('655cefcb-e9a6-4cb0-b54e-35dae12ca0ec', '655cefcb-e9a6-4cb0-b54e-35dae12ca0ec', '{"sub": "655cefcb-e9a6-4cb0-b54e-35dae12ca0ec", "name": "yash", "email": "yash1234@gmail.com", "email_verified": false, "phone_verified": false}', 'email', '2025-12-16 12:04:45.274488+00', '2025-12-16 12:04:45.275196+00', '2025-12-16 12:04:45.275196+00', 'd28e0a5d-ca30-4e42-9b68-7a4f2cb1ea7f'),
	('fd13ec5f-f3be-4660-a946-fa62be29088e', 'fd13ec5f-f3be-4660-a946-fa62be29088e', '{"sub": "fd13ec5f-f3be-4660-a946-fa62be29088e", "name": "Akhil", "email": "akhil123@gmail.com", "email_verified": false, "phone_verified": false}', 'email', '2025-12-17 09:49:31.751702+00', '2025-12-17 09:49:31.751753+00', '2025-12-17 09:49:31.751753+00', 'd25bcda4-c2e9-4aeb-8dd5-c7a3fcbaa466'),
	('e6327c2d-46b0-43d9-af90-55ec999837e9', 'e6327c2d-46b0-43d9-af90-55ec999837e9', '{"sub": "e6327c2d-46b0-43d9-af90-55ec999837e9", "name": "bharath", "email": "bharath123@gmail.com", "email_verified": false, "phone_verified": false}', 'email', '2025-12-23 11:45:09.879022+00', '2025-12-23 11:45:09.879627+00', '2025-12-23 11:45:09.879627+00', 'a4f2f731-171f-4bbb-ab6e-9c22f5b8e56a'),
	('242ade62-9982-47a8-9d1f-51ec1a9637a6', '242ade62-9982-47a8-9d1f-51ec1a9637a6', '{"sub": "242ade62-9982-47a8-9d1f-51ec1a9637a6", "email": "20d41a6216@gmail.com", "email_verified": true, "phone_verified": false}', 'email', '2026-01-20 06:24:17.233297+00', '2026-01-20 06:24:17.233349+00', '2026-01-20 06:24:17.233349+00', '3bd71d9c-3d7d-4d78-89e2-82811caeae47'),
	('ab88358a-388b-4c91-8ec6-c925db4600ff', 'ab88358a-388b-4c91-8ec6-c925db4600ff', '{"sub": "ab88358a-388b-4c91-8ec6-c925db4600ff", "email": "joshna123@gmail.com", "email_verified": false, "phone_verified": false}', 'email', '2026-02-10 07:23:45.306058+00', '2026-02-10 07:23:45.306118+00', '2026-02-10 07:23:45.306118+00', 'c3e8a02f-b6de-4bcf-8271-e685dafb0870');


--
-- Data for Name: instances; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--



--
-- Data for Name: oauth_clients; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--



--
-- Data for Name: sessions; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--

INSERT INTO "auth"."sessions" ("id", "user_id", "created_at", "updated_at", "factor_id", "aal", "not_after", "refreshed_at", "user_agent", "ip", "tag", "oauth_client_id", "refresh_token_hmac_key", "refresh_token_counter", "scopes") VALUES
	('78c6cb1e-c65e-459e-9f41-7c00b0579a94', '507ffe10-d495-44de-95d4-6a85d426e955', '2026-02-03 05:24:56.223033+00', '2026-02-09 10:17:53.919027+00', NULL, 'aal1', NULL, '2026-02-09 10:17:53.918936', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36 Edg/144.0.0.0', '124.123.176.32', NULL, NULL, NULL, NULL, NULL),
	('353c64f5-6734-4208-adc3-119102bfdbf2', '507ffe10-d495-44de-95d4-6a85d426e955', '2026-02-09 10:03:17.275562+00', '2026-02-09 11:02:01.326086+00', NULL, 'aal1', NULL, '2026-02-09 11:02:01.325979', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36 Edg/144.0.0.0', '124.123.176.32', NULL, NULL, NULL, NULL, NULL),
	('18efa5a4-9225-476d-9abe-a29958bd735f', '507ffe10-d495-44de-95d4-6a85d426e955', '2026-02-06 04:51:18.801958+00', '2026-02-09 12:02:13.912+00', NULL, 'aal1', NULL, '2026-02-09 12:02:13.911891', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36', '124.123.176.32', NULL, NULL, NULL, NULL, NULL),
	('b5985e72-bf30-4650-a0b9-954c0d5b99d6', '507ffe10-d495-44de-95d4-6a85d426e955', '2026-01-26 10:27:00.712384+00', '2026-01-26 10:27:00.712384+00', NULL, 'aal1', NULL, NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36', '175.101.16.250', NULL, NULL, NULL, NULL, NULL),
	('0b13cd88-58b4-482b-8fd2-ac117741e544', '507ffe10-d495-44de-95d4-6a85d426e955', '2026-01-28 05:43:31.943222+00', '2026-02-10 07:09:53.104931+00', NULL, 'aal1', NULL, '2026-02-10 07:09:53.104826', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36', '49.206.52.212', NULL, NULL, NULL, NULL, NULL),
	('6b4e6301-c46c-4d8c-b1fa-4553dc0e1af5', '507ffe10-d495-44de-95d4-6a85d426e955', '2026-02-06 06:05:27.072181+00', '2026-02-06 12:28:41.760354+00', NULL, 'aal1', NULL, '2026-02-06 12:28:41.760257', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36', '124.123.173.0', NULL, NULL, NULL, NULL, NULL),
	('fa59126e-0014-4497-89b8-1afd33e40563', 'ab88358a-388b-4c91-8ec6-c925db4600ff', '2026-02-10 09:08:33.274348+00', '2026-02-10 09:08:33.274348+00', NULL, 'aal1', NULL, NULL, 'Mozilla/5.0 (iPhone; CPU iPhone OS 15_0 like Mac OS X) AppleWebKit/603.1.30 (KHTML, like Gecko) Version/17.5 Mobile/15A5370a Safari/602.1', '49.206.52.212', NULL, NULL, NULL, NULL, NULL),
	('baac22cd-aff3-4145-83d5-4747d657d67d', '507ffe10-d495-44de-95d4-6a85d426e955', '2026-02-02 06:18:24.248919+00', '2026-02-02 12:30:18.573867+00', NULL, 'aal1', NULL, '2026-02-02 12:30:18.573769', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36', '124.123.161.133', NULL, NULL, NULL, NULL, NULL),
	('a67915a3-c8fc-426f-b188-0004c37359ac', '507ffe10-d495-44de-95d4-6a85d426e955', '2026-02-03 05:24:46.884369+00', '2026-02-03 05:24:46.884369+00', NULL, 'aal1', NULL, NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36 Edg/144.0.0.0', '124.123.161.133', NULL, NULL, NULL, NULL, NULL),
	('b9663a8f-fb39-4e64-ad63-7d5dc2232293', '507ffe10-d495-44de-95d4-6a85d426e955', '2026-01-26 10:27:07.067658+00', '2026-02-09 09:38:50.937152+00', NULL, 'aal1', NULL, '2026-02-09 09:38:50.937058', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36', '124.123.176.32', NULL, NULL, NULL, NULL, NULL);


--
-- Data for Name: mfa_amr_claims; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--

INSERT INTO "auth"."mfa_amr_claims" ("session_id", "created_at", "updated_at", "authentication_method", "id") VALUES
	('b5985e72-bf30-4650-a0b9-954c0d5b99d6', '2026-01-26 10:27:00.804509+00', '2026-01-26 10:27:00.804509+00', 'password', '99db71f8-1929-4cfd-8016-38390101f211'),
	('b9663a8f-fb39-4e64-ad63-7d5dc2232293', '2026-01-26 10:27:07.072234+00', '2026-01-26 10:27:07.072234+00', 'password', 'b0e0b504-9a38-4bf8-b1d6-c0f5e1083262'),
	('0b13cd88-58b4-482b-8fd2-ac117741e544', '2026-01-28 05:43:31.964189+00', '2026-01-28 05:43:31.964189+00', 'password', '697c450d-efb6-45c5-a534-f236f98393ce'),
	('baac22cd-aff3-4145-83d5-4747d657d67d', '2026-02-02 06:18:24.278005+00', '2026-02-02 06:18:24.278005+00', 'password', 'c4f4b985-a78c-46c3-83a0-f52239c92904'),
	('a67915a3-c8fc-426f-b188-0004c37359ac', '2026-02-03 05:24:46.91916+00', '2026-02-03 05:24:46.91916+00', 'password', 'e60f338c-939f-4ce7-bd73-d7d446806e4d'),
	('78c6cb1e-c65e-459e-9f41-7c00b0579a94', '2026-02-03 05:24:56.22579+00', '2026-02-03 05:24:56.22579+00', 'password', '8e23343f-18b9-4a8d-b405-5e1e30b98e05'),
	('18efa5a4-9225-476d-9abe-a29958bd735f', '2026-02-06 04:51:18.874791+00', '2026-02-06 04:51:18.874791+00', 'password', 'ba328370-6e8c-4842-94ca-29a1ab05a12f'),
	('6b4e6301-c46c-4d8c-b1fa-4553dc0e1af5', '2026-02-06 06:05:27.101216+00', '2026-02-06 06:05:27.101216+00', 'password', 'f55618a5-7ccc-4d4c-8393-38abc0eaaf39'),
	('353c64f5-6734-4208-adc3-119102bfdbf2', '2026-02-09 10:03:17.299931+00', '2026-02-09 10:03:17.299931+00', 'password', '2893b11f-359b-4e39-ba1d-16133be84f91'),
	('fa59126e-0014-4497-89b8-1afd33e40563', '2026-02-10 09:08:33.295987+00', '2026-02-10 09:08:33.295987+00', 'password', 'a0f127f4-bd9f-4880-9500-7b0327c0824f');


--
-- Data for Name: mfa_factors; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--



--
-- Data for Name: mfa_challenges; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--



--
-- Data for Name: oauth_authorizations; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--



--
-- Data for Name: oauth_client_states; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--



--
-- Data for Name: oauth_consents; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--



--
-- Data for Name: one_time_tokens; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--

INSERT INTO "auth"."one_time_tokens" ("id", "user_id", "token_type", "token_hash", "relates_to", "created_at", "updated_at") VALUES
	('1890a6b6-619e-47ab-89c4-3f4e39899154', '507ffe10-d495-44de-95d4-6a85d426e955', 'recovery_token', 'f1863abaf1d6eebac5840f522ab5c4680aa8afe71955f190b6c2baa9', 'lucky123@gmail.com', '2025-12-13 11:34:07.859094', '2025-12-13 11:34:07.859094');


--
-- Data for Name: refresh_tokens; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--

INSERT INTO "auth"."refresh_tokens" ("instance_id", "id", "token", "user_id", "revoked", "created_at", "updated_at", "parent", "session_id") VALUES
	('00000000-0000-0000-0000-000000000000', 293, 'z6mljp2t5axg', '507ffe10-d495-44de-95d4-6a85d426e955', false, '2026-01-26 10:27:00.761437+00', '2026-01-26 10:27:00.761437+00', NULL, 'b5985e72-bf30-4650-a0b9-954c0d5b99d6'),
	('00000000-0000-0000-0000-000000000000', 336, 't5vzfvorefm4', '507ffe10-d495-44de-95d4-6a85d426e955', true, '2026-02-06 05:51:18.241782+00', '2026-02-09 11:03:58.644296+00', 'c2ht4iaaxgph', '18efa5a4-9225-476d-9abe-a29958bd735f'),
	('00000000-0000-0000-0000-000000000000', 295, 'ozhymz6k6eqz', '507ffe10-d495-44de-95d4-6a85d426e955', true, '2026-01-28 05:43:31.957341+00', '2026-01-28 06:56:07.24608+00', NULL, '0b13cd88-58b4-482b-8fd2-ac117741e544'),
	('00000000-0000-0000-0000-000000000000', 316, '5q6klczibje4', '507ffe10-d495-44de-95d4-6a85d426e955', true, '2026-02-03 10:19:36.041954+00', '2026-02-10 05:08:29.055672+00', 'c4zhni2zpq63', '0b13cd88-58b4-482b-8fd2-ac117741e544'),
	('00000000-0000-0000-0000-000000000000', 296, 'i7wpgfwi4ulm', '507ffe10-d495-44de-95d4-6a85d426e955', true, '2026-01-28 06:56:07.257015+00', '2026-01-28 07:57:20.350196+00', 'ozhymz6k6eqz', '0b13cd88-58b4-482b-8fd2-ac117741e544'),
	('00000000-0000-0000-0000-000000000000', 297, '4iajfxmuanus', '507ffe10-d495-44de-95d4-6a85d426e955', true, '2026-01-28 07:57:20.364897+00', '2026-01-28 09:01:32.632466+00', 'i7wpgfwi4ulm', '0b13cd88-58b4-482b-8fd2-ac117741e544'),
	('00000000-0000-0000-0000-000000000000', 298, 'moxigxwvxugv', '507ffe10-d495-44de-95d4-6a85d426e955', true, '2026-01-28 09:01:32.633328+00', '2026-01-28 09:59:31.112279+00', '4iajfxmuanus', '0b13cd88-58b4-482b-8fd2-ac117741e544'),
	('00000000-0000-0000-0000-000000000000', 299, 'jk2wtcjczngs', '507ffe10-d495-44de-95d4-6a85d426e955', true, '2026-01-28 09:59:31.112945+00', '2026-01-28 12:27:29.748684+00', 'moxigxwvxugv', '0b13cd88-58b4-482b-8fd2-ac117741e544'),
	('00000000-0000-0000-0000-000000000000', 301, 'mwkxf2kxdfna', '507ffe10-d495-44de-95d4-6a85d426e955', true, '2026-02-02 06:18:24.269478+00', '2026-02-02 07:25:58.10567+00', NULL, 'baac22cd-aff3-4145-83d5-4747d657d67d'),
	('00000000-0000-0000-0000-000000000000', 302, 'aqpsu3saeftg', '507ffe10-d495-44de-95d4-6a85d426e955', true, '2026-02-02 07:25:58.118807+00', '2026-02-02 10:24:06.614679+00', 'mwkxf2kxdfna', 'baac22cd-aff3-4145-83d5-4747d657d67d'),
	('00000000-0000-0000-0000-000000000000', 303, 'hu72nuxn4lpf', '507ffe10-d495-44de-95d4-6a85d426e955', true, '2026-02-02 10:24:06.620936+00', '2026-02-02 11:22:18.744138+00', 'aqpsu3saeftg', 'baac22cd-aff3-4145-83d5-4747d657d67d'),
	('00000000-0000-0000-0000-000000000000', 304, 'ta4nv7vg4gkk', '507ffe10-d495-44de-95d4-6a85d426e955', true, '2026-02-02 11:22:18.746683+00', '2026-02-02 12:30:18.565396+00', 'hu72nuxn4lpf', 'baac22cd-aff3-4145-83d5-4747d657d67d'),
	('00000000-0000-0000-0000-000000000000', 305, 'y345u4rkeiym', '507ffe10-d495-44de-95d4-6a85d426e955', false, '2026-02-02 12:30:18.567706+00', '2026-02-02 12:30:18.567706+00', 'ta4nv7vg4gkk', 'baac22cd-aff3-4145-83d5-4747d657d67d'),
	('00000000-0000-0000-0000-000000000000', 300, '3gdxr5pw4dr2', '507ffe10-d495-44de-95d4-6a85d426e955', true, '2026-01-28 12:27:29.751895+00', '2026-02-03 05:06:28.051566+00', 'jk2wtcjczngs', '0b13cd88-58b4-482b-8fd2-ac117741e544'),
	('00000000-0000-0000-0000-000000000000', 307, '3dcxzuiy4iqt', '507ffe10-d495-44de-95d4-6a85d426e955', false, '2026-02-03 05:24:46.910318+00', '2026-02-03 05:24:46.910318+00', NULL, 'a67915a3-c8fc-426f-b188-0004c37359ac'),
	('00000000-0000-0000-0000-000000000000', 308, 'rihvamh6lzva', '507ffe10-d495-44de-95d4-6a85d426e955', true, '2026-02-03 05:24:56.224265+00', '2026-02-03 06:27:46.786264+00', NULL, '78c6cb1e-c65e-459e-9f41-7c00b0579a94'),
	('00000000-0000-0000-0000-000000000000', 306, 'qiqwb3jermfe', '507ffe10-d495-44de-95d4-6a85d426e955', true, '2026-02-03 05:06:28.066426+00', '2026-02-03 06:45:01.936293+00', '3gdxr5pw4dr2', '0b13cd88-58b4-482b-8fd2-ac117741e544'),
	('00000000-0000-0000-0000-000000000000', 310, 'u3vyvumqrr4d', '507ffe10-d495-44de-95d4-6a85d426e955', true, '2026-02-03 06:45:01.947368+00', '2026-02-03 07:43:05.176616+00', 'qiqwb3jermfe', '0b13cd88-58b4-482b-8fd2-ac117741e544'),
	('00000000-0000-0000-0000-000000000000', 309, 'yjokowuvncty', '507ffe10-d495-44de-95d4-6a85d426e955', true, '2026-02-03 06:27:46.791411+00', '2026-02-03 07:47:36.570063+00', 'rihvamh6lzva', '78c6cb1e-c65e-459e-9f41-7c00b0579a94'),
	('00000000-0000-0000-0000-000000000000', 312, 'aursb5gywujv', '507ffe10-d495-44de-95d4-6a85d426e955', true, '2026-02-03 07:47:36.570934+00', '2026-02-03 09:11:39.925419+00', 'yjokowuvncty', '78c6cb1e-c65e-459e-9f41-7c00b0579a94'),
	('00000000-0000-0000-0000-000000000000', 311, '7tddbhhxaf5t', '507ffe10-d495-44de-95d4-6a85d426e955', true, '2026-02-03 07:43:05.182271+00', '2026-02-03 09:21:10.493174+00', 'u3vyvumqrr4d', '0b13cd88-58b4-482b-8fd2-ac117741e544'),
	('00000000-0000-0000-0000-000000000000', 313, '2ywynsvcudgo', '507ffe10-d495-44de-95d4-6a85d426e955', true, '2026-02-03 09:11:39.92626+00', '2026-02-03 10:12:49.268313+00', 'aursb5gywujv', '78c6cb1e-c65e-459e-9f41-7c00b0579a94'),
	('00000000-0000-0000-0000-000000000000', 314, 'c4zhni2zpq63', '507ffe10-d495-44de-95d4-6a85d426e955', true, '2026-02-03 09:21:10.495166+00', '2026-02-03 10:19:36.038144+00', '7tddbhhxaf5t', '0b13cd88-58b4-482b-8fd2-ac117741e544'),
	('00000000-0000-0000-0000-000000000000', 315, 'gmgkzuo2vfqs', '507ffe10-d495-44de-95d4-6a85d426e955', true, '2026-02-03 10:12:49.272703+00', '2026-02-03 11:15:56.78775+00', '2ywynsvcudgo', '78c6cb1e-c65e-459e-9f41-7c00b0579a94'),
	('00000000-0000-0000-0000-000000000000', 317, 'utle4qxcpzzp', '507ffe10-d495-44de-95d4-6a85d426e955', true, '2026-02-03 11:15:56.789609+00', '2026-02-03 12:17:42.180407+00', 'gmgkzuo2vfqs', '78c6cb1e-c65e-459e-9f41-7c00b0579a94'),
	('00000000-0000-0000-0000-000000000000', 318, 'bltk3agt6sof', '507ffe10-d495-44de-95d4-6a85d426e955', true, '2026-02-03 12:17:42.181173+00', '2026-02-04 05:09:44.009864+00', 'utle4qxcpzzp', '78c6cb1e-c65e-459e-9f41-7c00b0579a94'),
	('00000000-0000-0000-0000-000000000000', 319, '2ibop6657v56', '507ffe10-d495-44de-95d4-6a85d426e955', true, '2026-02-04 05:09:44.029729+00', '2026-02-04 06:11:23.970304+00', 'bltk3agt6sof', '78c6cb1e-c65e-459e-9f41-7c00b0579a94'),
	('00000000-0000-0000-0000-000000000000', 320, 'jekjhtoyy5fx', '507ffe10-d495-44de-95d4-6a85d426e955', true, '2026-02-04 06:11:23.977162+00', '2026-02-04 07:10:11.744737+00', '2ibop6657v56', '78c6cb1e-c65e-459e-9f41-7c00b0579a94'),
	('00000000-0000-0000-0000-000000000000', 321, 'vzy4xxfcigtk', '507ffe10-d495-44de-95d4-6a85d426e955', true, '2026-02-04 07:10:11.749483+00', '2026-02-04 08:25:17.690014+00', 'jekjhtoyy5fx', '78c6cb1e-c65e-459e-9f41-7c00b0579a94'),
	('00000000-0000-0000-0000-000000000000', 322, 'csv4l555vdzv', '507ffe10-d495-44de-95d4-6a85d426e955', true, '2026-02-04 08:25:17.705725+00', '2026-02-04 09:26:25.191848+00', 'vzy4xxfcigtk', '78c6cb1e-c65e-459e-9f41-7c00b0579a94'),
	('00000000-0000-0000-0000-000000000000', 323, 'xqevzgsxjyew', '507ffe10-d495-44de-95d4-6a85d426e955', true, '2026-02-04 09:26:25.192863+00', '2026-02-04 10:41:55.637937+00', 'csv4l555vdzv', '78c6cb1e-c65e-459e-9f41-7c00b0579a94'),
	('00000000-0000-0000-0000-000000000000', 324, 'g6dr2o5e2lym', '507ffe10-d495-44de-95d4-6a85d426e955', true, '2026-02-04 10:41:55.641768+00', '2026-02-04 11:41:31.215863+00', 'xqevzgsxjyew', '78c6cb1e-c65e-459e-9f41-7c00b0579a94'),
	('00000000-0000-0000-0000-000000000000', 325, '7p66izzkyljn', '507ffe10-d495-44de-95d4-6a85d426e955', true, '2026-02-04 11:41:31.225947+00', '2026-02-05 04:50:22.639904+00', 'g6dr2o5e2lym', '78c6cb1e-c65e-459e-9f41-7c00b0579a94'),
	('00000000-0000-0000-0000-000000000000', 326, 'kobhiozyrw3w', '507ffe10-d495-44de-95d4-6a85d426e955', true, '2026-02-05 04:50:22.65793+00', '2026-02-05 05:48:38.046762+00', '7p66izzkyljn', '78c6cb1e-c65e-459e-9f41-7c00b0579a94'),
	('00000000-0000-0000-0000-000000000000', 327, '2wteoz3vkh62', '507ffe10-d495-44de-95d4-6a85d426e955', true, '2026-02-05 05:48:38.06245+00', '2026-02-05 06:46:56.962031+00', 'kobhiozyrw3w', '78c6cb1e-c65e-459e-9f41-7c00b0579a94'),
	('00000000-0000-0000-0000-000000000000', 328, 'b6lkkw57c552', '507ffe10-d495-44de-95d4-6a85d426e955', true, '2026-02-05 06:46:56.964416+00', '2026-02-05 07:45:12.358209+00', '2wteoz3vkh62', '78c6cb1e-c65e-459e-9f41-7c00b0579a94'),
	('00000000-0000-0000-0000-000000000000', 329, 'kfjx6xv5l742', '507ffe10-d495-44de-95d4-6a85d426e955', true, '2026-02-05 07:45:12.368367+00', '2026-02-05 09:33:04.608366+00', 'b6lkkw57c552', '78c6cb1e-c65e-459e-9f41-7c00b0579a94'),
	('00000000-0000-0000-0000-000000000000', 294, 'llokjvkbwjl7', '507ffe10-d495-44de-95d4-6a85d426e955', true, '2026-01-26 10:27:07.069326+00', '2026-02-05 09:59:33.673512+00', NULL, 'b9663a8f-fb39-4e64-ad63-7d5dc2232293'),
	('00000000-0000-0000-0000-000000000000', 331, 'jubv4yua3h67', '507ffe10-d495-44de-95d4-6a85d426e955', true, '2026-02-05 09:59:33.675603+00', '2026-02-05 11:02:57.640175+00', 'llokjvkbwjl7', 'b9663a8f-fb39-4e64-ad63-7d5dc2232293'),
	('00000000-0000-0000-0000-000000000000', 332, 'chgmu7dzay2d', '507ffe10-d495-44de-95d4-6a85d426e955', true, '2026-02-05 11:02:57.658167+00', '2026-02-05 12:05:01.573519+00', 'jubv4yua3h67', 'b9663a8f-fb39-4e64-ad63-7d5dc2232293'),
	('00000000-0000-0000-0000-000000000000', 330, 'ywqqspvgtr6f', '507ffe10-d495-44de-95d4-6a85d426e955', true, '2026-02-05 09:33:04.614525+00', '2026-02-06 05:08:37.592715+00', 'kfjx6xv5l742', '78c6cb1e-c65e-459e-9f41-7c00b0579a94'),
	('00000000-0000-0000-0000-000000000000', 334, 'c2ht4iaaxgph', '507ffe10-d495-44de-95d4-6a85d426e955', true, '2026-02-06 04:51:18.836577+00', '2026-02-06 05:51:18.236786+00', NULL, '18efa5a4-9225-476d-9abe-a29958bd735f'),
	('00000000-0000-0000-0000-000000000000', 335, 'l6ak3uufbvyl', '507ffe10-d495-44de-95d4-6a85d426e955', true, '2026-02-06 05:08:37.600857+00', '2026-02-06 06:07:04.477723+00', 'ywqqspvgtr6f', '78c6cb1e-c65e-459e-9f41-7c00b0579a94'),
	('00000000-0000-0000-0000-000000000000', 337, 'tvef2nb3laqg', '507ffe10-d495-44de-95d4-6a85d426e955', true, '2026-02-06 06:05:27.094461+00', '2026-02-06 07:03:55.537872+00', NULL, '6b4e6301-c46c-4d8c-b1fa-4553dc0e1af5'),
	('00000000-0000-0000-0000-000000000000', 338, '5ih4pt7gpa5c', '507ffe10-d495-44de-95d4-6a85d426e955', true, '2026-02-06 06:07:04.481288+00', '2026-02-06 07:38:57.336543+00', 'l6ak3uufbvyl', '78c6cb1e-c65e-459e-9f41-7c00b0579a94'),
	('00000000-0000-0000-0000-000000000000', 340, 'msywylq3vx5e', '507ffe10-d495-44de-95d4-6a85d426e955', true, '2026-02-06 07:38:57.339619+00', '2026-02-06 09:24:32.282352+00', '5ih4pt7gpa5c', '78c6cb1e-c65e-459e-9f41-7c00b0579a94'),
	('00000000-0000-0000-0000-000000000000', 339, '7qip4qywwjx7', '507ffe10-d495-44de-95d4-6a85d426e955', true, '2026-02-06 07:03:55.549373+00', '2026-02-06 09:31:48.382459+00', 'tvef2nb3laqg', '6b4e6301-c46c-4d8c-b1fa-4553dc0e1af5'),
	('00000000-0000-0000-0000-000000000000', 341, '4efgvvcrbsxl', '507ffe10-d495-44de-95d4-6a85d426e955', true, '2026-02-06 09:24:32.286919+00', '2026-02-06 10:22:46.993314+00', 'msywylq3vx5e', '78c6cb1e-c65e-459e-9f41-7c00b0579a94'),
	('00000000-0000-0000-0000-000000000000', 342, 'gxdt7utifgzr', '507ffe10-d495-44de-95d4-6a85d426e955', true, '2026-02-06 09:31:48.387099+00', '2026-02-06 10:29:57.163881+00', '7qip4qywwjx7', '6b4e6301-c46c-4d8c-b1fa-4553dc0e1af5'),
	('00000000-0000-0000-0000-000000000000', 333, '3kqubuqbueoo', '507ffe10-d495-44de-95d4-6a85d426e955', true, '2026-02-05 12:05:01.587043+00', '2026-02-06 14:52:52.557485+00', 'chgmu7dzay2d', 'b9663a8f-fb39-4e64-ad63-7d5dc2232293'),
	('00000000-0000-0000-0000-000000000000', 361, 'kv4u6wv7k4hr', '507ffe10-d495-44de-95d4-6a85d426e955', true, '2026-02-09 07:12:30.453105+00', '2026-02-09 08:19:49.37427+00', '5l26tlo7xctn', '78c6cb1e-c65e-459e-9f41-7c00b0579a94'),
	('00000000-0000-0000-0000-000000000000', 362, 'smmbyga47mlo', '507ffe10-d495-44de-95d4-6a85d426e955', true, '2026-02-09 07:59:31.906327+00', '2026-02-09 09:38:50.929486+00', 's6fs6vyvz4cw', 'b9663a8f-fb39-4e64-ad63-7d5dc2232293'),
	('00000000-0000-0000-0000-000000000000', 343, '62jzahpotsck', '507ffe10-d495-44de-95d4-6a85d426e955', true, '2026-02-06 10:22:46.997167+00', '2026-02-06 11:21:05.957258+00', '4efgvvcrbsxl', '78c6cb1e-c65e-459e-9f41-7c00b0579a94'),
	('00000000-0000-0000-0000-000000000000', 364, 'urd5t53rzttv', '507ffe10-d495-44de-95d4-6a85d426e955', false, '2026-02-09 09:38:50.932398+00', '2026-02-09 09:38:50.932398+00', 'smmbyga47mlo', 'b9663a8f-fb39-4e64-ad63-7d5dc2232293'),
	('00000000-0000-0000-0000-000000000000', 344, 'nfd5lbz7lkxl', '507ffe10-d495-44de-95d4-6a85d426e955', true, '2026-02-06 10:29:57.16885+00', '2026-02-06 11:28:26.277575+00', 'gxdt7utifgzr', '6b4e6301-c46c-4d8c-b1fa-4553dc0e1af5'),
	('00000000-0000-0000-0000-000000000000', 345, 'igi67kmeyxv4', '507ffe10-d495-44de-95d4-6a85d426e955', true, '2026-02-06 11:21:05.966122+00', '2026-02-06 12:21:06.534098+00', '62jzahpotsck', '78c6cb1e-c65e-459e-9f41-7c00b0579a94'),
	('00000000-0000-0000-0000-000000000000', 363, 'kyt64aqd36wt', '507ffe10-d495-44de-95d4-6a85d426e955', true, '2026-02-09 08:19:49.37602+00', '2026-02-09 10:17:53.912915+00', 'kv4u6wv7k4hr', '78c6cb1e-c65e-459e-9f41-7c00b0579a94'),
	('00000000-0000-0000-0000-000000000000', 346, 'sohwv6jg3gtp', '507ffe10-d495-44de-95d4-6a85d426e955', true, '2026-02-06 11:28:26.284305+00', '2026-02-06 12:28:41.749958+00', 'nfd5lbz7lkxl', '6b4e6301-c46c-4d8c-b1fa-4553dc0e1af5'),
	('00000000-0000-0000-0000-000000000000', 348, 'iwfr2hagb5wt', '507ffe10-d495-44de-95d4-6a85d426e955', false, '2026-02-06 12:28:41.754163+00', '2026-02-06 12:28:41.754163+00', 'sohwv6jg3gtp', '6b4e6301-c46c-4d8c-b1fa-4553dc0e1af5'),
	('00000000-0000-0000-0000-000000000000', 366, 'cxnqplzlmmwt', '507ffe10-d495-44de-95d4-6a85d426e955', false, '2026-02-09 10:17:53.913726+00', '2026-02-09 10:17:53.913726+00', 'kyt64aqd36wt', '78c6cb1e-c65e-459e-9f41-7c00b0579a94'),
	('00000000-0000-0000-0000-000000000000', 349, 'otrrrt24lpff', '507ffe10-d495-44de-95d4-6a85d426e955', true, '2026-02-06 14:52:52.562618+00', '2026-02-06 15:51:30.17871+00', '3kqubuqbueoo', 'b9663a8f-fb39-4e64-ad63-7d5dc2232293'),
	('00000000-0000-0000-0000-000000000000', 365, 'ejqip6zepfin', '507ffe10-d495-44de-95d4-6a85d426e955', true, '2026-02-09 10:03:17.293724+00', '2026-02-09 11:02:01.31205+00', NULL, '353c64f5-6734-4208-adc3-119102bfdbf2'),
	('00000000-0000-0000-0000-000000000000', 350, 'jzohtye4t4rr', '507ffe10-d495-44de-95d4-6a85d426e955', true, '2026-02-06 15:51:30.185351+00', '2026-02-07 06:14:05.620011+00', 'otrrrt24lpff', 'b9663a8f-fb39-4e64-ad63-7d5dc2232293'),
	('00000000-0000-0000-0000-000000000000', 367, 'cqhlqrxq5ot3', '507ffe10-d495-44de-95d4-6a85d426e955', false, '2026-02-09 11:02:01.31576+00', '2026-02-09 11:02:01.31576+00', 'ejqip6zepfin', '353c64f5-6734-4208-adc3-119102bfdbf2'),
	('00000000-0000-0000-0000-000000000000', 351, 'tg364z4hwez3', '507ffe10-d495-44de-95d4-6a85d426e955', true, '2026-02-07 06:14:05.640041+00', '2026-02-07 07:12:20.179928+00', 'jzohtye4t4rr', 'b9663a8f-fb39-4e64-ad63-7d5dc2232293'),
	('00000000-0000-0000-0000-000000000000', 347, 'hfg4o3nmszdo', '507ffe10-d495-44de-95d4-6a85d426e955', true, '2026-02-06 12:21:06.535933+00', '2026-02-07 07:29:48.514727+00', 'igi67kmeyxv4', '78c6cb1e-c65e-459e-9f41-7c00b0579a94'),
	('00000000-0000-0000-0000-000000000000', 368, 'otgvms2ohoc2', '507ffe10-d495-44de-95d4-6a85d426e955', true, '2026-02-09 11:03:58.645061+00', '2026-02-09 12:02:13.885284+00', 't5vzfvorefm4', '18efa5a4-9225-476d-9abe-a29958bd735f'),
	('00000000-0000-0000-0000-000000000000', 353, '5nxstpg22qf4', '507ffe10-d495-44de-95d4-6a85d426e955', true, '2026-02-07 07:29:48.515582+00', '2026-02-07 09:12:58.296757+00', 'hfg4o3nmszdo', '78c6cb1e-c65e-459e-9f41-7c00b0579a94'),
	('00000000-0000-0000-0000-000000000000', 369, 'hwyhtckpaiff', '507ffe10-d495-44de-95d4-6a85d426e955', false, '2026-02-09 12:02:13.897783+00', '2026-02-09 12:02:13.897783+00', 'otgvms2ohoc2', '18efa5a4-9225-476d-9abe-a29958bd735f'),
	('00000000-0000-0000-0000-000000000000', 354, '6lbc4cmzxf5l', '507ffe10-d495-44de-95d4-6a85d426e955', true, '2026-02-07 09:12:58.301806+00', '2026-02-07 10:32:54.606734+00', '5nxstpg22qf4', '78c6cb1e-c65e-459e-9f41-7c00b0579a94'),
	('00000000-0000-0000-0000-000000000000', 352, 'uizbmokvftac', '507ffe10-d495-44de-95d4-6a85d426e955', true, '2026-02-07 07:12:20.186169+00', '2026-02-07 11:28:45.11593+00', 'tg364z4hwez3', 'b9663a8f-fb39-4e64-ad63-7d5dc2232293'),
	('00000000-0000-0000-0000-000000000000', 370, '52cloitztp6b', '507ffe10-d495-44de-95d4-6a85d426e955', true, '2026-02-10 05:08:29.076896+00', '2026-02-10 06:11:05.107911+00', '5q6klczibje4', '0b13cd88-58b4-482b-8fd2-ac117741e544'),
	('00000000-0000-0000-0000-000000000000', 355, 'enxbz5wregnh', '507ffe10-d495-44de-95d4-6a85d426e955', true, '2026-02-07 10:32:54.618648+00', '2026-02-07 11:31:41.686557+00', '6lbc4cmzxf5l', '78c6cb1e-c65e-459e-9f41-7c00b0579a94'),
	('00000000-0000-0000-0000-000000000000', 357, 'r6vtnse3vkrx', '507ffe10-d495-44de-95d4-6a85d426e955', true, '2026-02-07 11:31:41.687315+00', '2026-02-09 05:15:45.632583+00', 'enxbz5wregnh', '78c6cb1e-c65e-459e-9f41-7c00b0579a94'),
	('00000000-0000-0000-0000-000000000000', 371, 'xltaz2obbg4q', '507ffe10-d495-44de-95d4-6a85d426e955', true, '2026-02-10 06:11:05.111076+00', '2026-02-10 07:09:53.083875+00', '52cloitztp6b', '0b13cd88-58b4-482b-8fd2-ac117741e544'),
	('00000000-0000-0000-0000-000000000000', 356, 'ig3ucsgcwvpz', '507ffe10-d495-44de-95d4-6a85d426e955', true, '2026-02-07 11:28:45.118871+00', '2026-02-09 05:29:13.421403+00', 'uizbmokvftac', 'b9663a8f-fb39-4e64-ad63-7d5dc2232293'),
	('00000000-0000-0000-0000-000000000000', 372, 'd3zelvoad3ou', '507ffe10-d495-44de-95d4-6a85d426e955', false, '2026-02-10 07:09:53.094883+00', '2026-02-10 07:09:53.094883+00', 'xltaz2obbg4q', '0b13cd88-58b4-482b-8fd2-ac117741e544'),
	('00000000-0000-0000-0000-000000000000', 358, 'ntq5px4zsydm', '507ffe10-d495-44de-95d4-6a85d426e955', true, '2026-02-09 05:15:45.653888+00', '2026-02-09 06:14:03.476588+00', 'r6vtnse3vkrx', '78c6cb1e-c65e-459e-9f41-7c00b0579a94'),
	('00000000-0000-0000-0000-000000000000', 360, '5l26tlo7xctn', '507ffe10-d495-44de-95d4-6a85d426e955', true, '2026-02-09 06:14:03.478698+00', '2026-02-09 07:12:30.449629+00', 'ntq5px4zsydm', '78c6cb1e-c65e-459e-9f41-7c00b0579a94'),
	('00000000-0000-0000-0000-000000000000', 359, 's6fs6vyvz4cw', '507ffe10-d495-44de-95d4-6a85d426e955', true, '2026-02-09 05:29:13.424773+00', '2026-02-09 07:59:31.896961+00', 'ig3ucsgcwvpz', 'b9663a8f-fb39-4e64-ad63-7d5dc2232293'),
	('00000000-0000-0000-0000-000000000000', 375, 'ma36fi7traww', 'ab88358a-388b-4c91-8ec6-c925db4600ff', false, '2026-02-10 09:08:33.291054+00', '2026-02-10 09:08:33.291054+00', NULL, 'fa59126e-0014-4497-89b8-1afd33e40563');


--
-- Data for Name: sso_providers; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--



--
-- Data for Name: saml_providers; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--



--
-- Data for Name: saml_relay_states; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--



--
-- Data for Name: sso_domains; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--



--
-- Data for Name: states; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- Data for Name: cfs; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- Data for Name: price_lists; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO "public"."price_lists" ("id", "name", "effective_from", "effective_to", "is_active", "created_at") VALUES
	('1a3e0b14-56bd-4d26-9601-ab1e00b864fb', 'VINSA Sheets Price List – Pilot', '2025-12-27', NULL, true, '2025-12-27 06:19:25.923039+00'),
	('150708a5-67d5-4231-b2dc-f8134d0f0c86', 'Sample Price List - Confectionery', '2025-12-26', NULL, false, '2025-12-26 09:49:04.905833+00'),
	('85dd350e-2cc9-49cf-9e5b-e8ee124c6fa0', 'Confectionery Price List – 8% Margin', '2025-12-30', NULL, true, '2025-12-30 11:06:05.674811+00'),
	('e7782d34-d5a7-472d-8f94-e5d0ad54e8da', 'Banat Toothbrushes', '2026-01-07', NULL, true, '2026-01-07 09:10:39.01164+00'),
	('b4fe5f92-95a5-4d81-8212-b3c9334329ce', 'Batteries Price List', '2026-01-07', NULL, true, '2026-01-07 12:39:49.988137+00'),
	('b48fedca-8be3-471a-b65b-2e4b4d8d6e84', 'Hair Dye Price List', '2026-01-08', NULL, true, '2026-01-08 09:11:20.036221+00'),
	('b7131e5e-e961-4fd3-9b91-046bb1953a5b', 'Universal Price List - 5%', '2026-01-09', NULL, true, '2026-01-09 09:17:17.150573+00'),
	('e6ca4f2a-231c-4033-9c17-901d3b84b7ed', 'Universal Price List - 7%', '2026-01-09', NULL, true, '2026-01-09 09:17:17.150573+00'),
	('949695db-7393-4867-87a9-cf8fde6e647e', 'Universal Price List - 8%', '2026-01-09', NULL, true, '2026-01-09 09:17:17.150573+00'),
	('ada56e0b-2d1b-4be6-b8b1-175f2a8ece36', 'Confectionery Price List – Pilot', '2025-12-27', NULL, false, '2025-12-27 06:19:25.923039+00'),
	('da75a3ca-9bf2-40d6-abd9-6e93656e3a07', 'Confectionery Price List – 7% Margin', '2025-12-30', NULL, false, '2025-12-30 11:06:05.674811+00'),
	('f316b6b2-edc6-4a03-add6-0ee035409c65', 'VINSA Price List – 8% Margin', '2026-02-02', NULL, true, '2026-02-02 05:32:35.07366+00');


--
-- Data for Name: customer_state_price_lists; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- Data for Name: customers; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO "public"."customers" ("id", "name", "phone", "address", "status", "created_at", "updated_at", "customer_level", "default_price_list_id", "gstin", "email", "auth_user_id") VALUES
	('be840922-1ee9-4306-a243-3379be6d9ea5', 'AkhilReddy', NULL, NULL, 'active', '2025-12-25 05:22:34.94333+00', '2025-12-25 05:22:34.94333+00', 'cf', '85dd350e-2cc9-49cf-9e5b-e8ee124c6fa0', NULL, NULL, NULL),
	('d38586d1-bc1f-4888-b18f-b4e9ab5b7cb4', 'ChintuGoud', NULL, NULL, 'active', '2026-01-13 09:19:16.345173+00', '2026-01-13 09:19:16.345173+00', 'dbr', '85dd350e-2cc9-49cf-9e5b-e8ee124c6fa0', NULL, NULL, NULL),
	('4b27b6ac-6829-468b-88b9-5345de902bdd', 'BharathReddy', NULL, NULL, 'active', '2025-12-25 05:22:47.156542+00', '2025-12-25 05:22:47.156542+00', 'ss', '85dd350e-2cc9-49cf-9e5b-e8ee124c6fa0', NULL, NULL, NULL),
	('ee6aef1a-e1a1-40b6-b513-09ed94b02513', 'Yashwanth', '8466014869', 'Champapet', 'active', '2026-01-22 06:15:36.864068+00', '2026-01-22 06:15:36.864068+00', 'retailer', '85dd350e-2cc9-49cf-9e5b-e8ee124c6fa0', '12EYHPA6773H1Z5', NULL, NULL),
	('6557fdb6-a6c5-4e8a-b172-5a4500059657', 'joshna Reddy', '1234567890', 'isbb asu sai iabib', 'active', '2026-02-10 07:23:45.468824+00', '2026-02-10 07:23:45.468824+00', 'cf', NULL, NULL, 'joshna123@gmail.com', 'ab88358a-388b-4c91-8ec6-c925db4600ff');


--
-- Data for Name: super_stockists; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- Data for Name: distributors; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- Data for Name: inventory_items; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO "public"."inventory_items" ("id", "product_name", "sku", "quantity", "created_at", "updated_at", "product_id") VALUES
	('ff7148b2-cbb1-4505-a40b-32f0c0423ccf', 'BANAT 512152 (BANAT RELAXION)', 'BANAT_512152', 7700, '2026-01-08 10:53:21.5876+00', '2026-01-08 10:53:21.5876+00', 'a05fc306-e699-42c8-835e-244fa203e018'),
	('1aaad8f4-bd0f-43be-81be-5d15e8ff2d9f', 'Hearties', 'CONF-HEARTIES', 5000, '2025-12-29 10:45:21.95284+00', '2025-12-29 10:45:21.95284+00', '4ebef7d7-1ada-4fc0-b91f-57c998e6b986'),
	('43ec1b27-6309-4905-b0ed-dfd295eb9e18', 'Imli Goli', 'CONF-IMLI-GOLI', 5000, '2025-12-29 10:45:21.95284+00', '2026-01-22 12:05:12.491177+00', '1132a748-8e6a-4cbe-bd2e-b631b08c5299'),
	('da851f85-89b1-47ec-8402-0d023d28fa48', 'Jelly ₹100', 'CONF-JELLY-100', 5000, '2025-12-29 10:45:21.95284+00', '2025-12-29 10:45:21.95284+00', 'a22ded09-947e-42d9-a2aa-dd1b5dba399b'),
	('52d219c0-ef3c-4594-a588-80cf5e2bff09', 'Coco Bite', 'CONF-COCO-BITE', 100, '2025-12-29 10:45:21.95284+00', '2025-12-29 10:45:21.95284+00', '54d5a20b-fe0b-4560-93cd-47b72affb71e'),
	('39ba5e34-ee99-49ae-8078-ef49928582bf', 'Jelly Jar 300/-', 'CONF-JELLY-JAR-300', 5000, '2025-12-27 11:16:56.354074+00', '2025-12-27 11:16:56.354074+00', 'f07768b9-194d-485c-92ee-d41e4437488f'),
	('01d6714b-7c26-434d-9c9a-45756038a4e0', 'Jelly Lollipop', 'CONF-JELLY-LOLLIPOP', 5000, '2025-12-29 10:45:21.95284+00', '2025-12-29 10:45:21.95284+00', '6704d963-ee43-4223-be0d-319dfdd3e7f1'),
	('bb1dfec1-5446-4646-bfab-2af9fba2c2c4', 'VINSA 104 (1+1) - Carton (48x12=576 sets)', 'VINSA_104', 100, '2025-12-29 10:45:21.95284+00', '2026-01-19 06:55:27.768286+00', 'ee9051eb-6fa5-41b4-bf8e-21adbba14a23'),
	('041df962-7081-45aa-afbc-3c551227523a', 'Juicy Strawberry', 'CONF-JUICY-STRAWBERRY', 5000, '2025-12-29 10:45:21.95284+00', '2025-12-29 10:45:21.95284+00', '1e5409d1-7b90-402f-a378-5defb5e69f0f'),
	('1827be3d-0768-4762-b37e-fabab407397c', 'Lollipop (MRP 2/-)', 'CONF-LOLLIPOP-MRP-2', 5000, '2025-12-27 11:16:56.354074+00', '2025-12-27 11:16:56.354074+00', '9d988a1b-165e-4752-9ee4-9b8165ec9c6d'),
	('8046036b-451b-4eff-8508-04e150e467c6', 'Lollipop ₹5', 'CONF-LOLLIPOP-5', 5000, '2025-12-29 10:45:21.95284+00', '2025-12-29 10:45:21.95284+00', 'a58edab7-b51c-41ee-8b89-ab15b9d92d7b'),
	('047abb82-dcb9-48fb-975b-9f6e0fdb6385', 'TEST_ITEM', 'TEST-1', 70, '2025-12-23 10:21:50.206136+00', '2025-12-24 09:59:08.454522+00', NULL),
	('8fa76a5d-9b7b-4579-81fb-90a56aae5998', 'PAE01&PAE04 (25/-)', 'PAE01-PAE04-25', 0, '2025-12-29 10:45:21.95284+00', '2025-12-29 10:45:21.95284+00', NULL),
	('24cb0441-ca45-4369-af30-ae1f472940cd', 'Lollipop ₹10', 'CONF-LOLLIPOP-10', 0, '2025-12-29 10:45:21.95284+00', '2025-12-29 10:45:21.95284+00', NULL),
	('9109eb2e-9eb9-430f-bd17-697ee5a3cccd', 'Lollipop Pillow Pouch', 'CONF-LOLLIPOP-PILLOW-POUCH', 5000, '2025-12-29 10:45:21.95284+00', '2025-12-29 10:45:21.95284+00', 'a64da10d-c7f2-4c56-8d5c-c7ac93874af3'),
	('b92114a2-1097-4788-ad0b-3978618d70ed', 'Coconut Candy', 'CONF-COCONUT-CANDY', 5000, '2025-12-29 10:45:21.95284+00', '2025-12-29 10:45:21.95284+00', '8b6e4f30-55dd-45e1-bb23-d219be42cb3b'),
	('b99c765d-9f47-4089-9bbb-b8c900070cf8', 'Mango Candy', 'CONF-MANGO-CANDY', 5000, '2025-12-29 10:45:21.95284+00', '2025-12-29 10:45:21.95284+00', '6dfd3869-3f42-420d-a8b5-14db9d79ebbc'),
	('7ce66f7e-f57f-41b0-aeea-8a17cc47f24a', 'Milk Eclairs', 'CONF-MILK-ECLAIRS', 5000, '2025-12-29 10:45:21.95284+00', '2025-12-29 10:45:21.95284+00', 'f8ff0e9b-a5f2-4b87-8a58-0ed87838018b'),
	('ddeec3e7-8edc-438f-9992-08ba677e0beb', 'Coffee Candy', 'CONF-COFFEE-CANDY', 5000, '2025-12-29 10:45:21.95284+00', '2025-12-29 10:45:21.95284+00', '12944b53-a0ec-4b23-8f85-26987652bec7'),
	('9c287759-a40b-4aab-8bae-c372aca079a3', 'Mint Ball Candy', 'CONF-MINT-BALL-CANDY', 5000, '2025-12-29 10:45:21.95284+00', '2025-12-29 10:45:21.95284+00', '7097e26c-64ba-44fb-a702-237d1d6bca0e'),
	('aa39929f-2381-4a29-80e9-d5dcee008d52', 'Mix Fruit Ball Candy', 'CONF-MIX-FRUIT-BALL-CANDY', 5000, '2025-12-29 10:45:21.95284+00', '2025-12-29 10:45:21.95284+00', '0bc8e766-f61a-44c2-85b3-18c335ba1c3d'),
	('10ba8887-316d-4b46-a44a-0c2da613a14c', 'Coffee Time', 'CONF-COFFEE-TIME', 5000, '2025-12-29 10:45:21.95284+00', '2025-12-29 10:45:21.95284+00', '17daa5c0-9f5a-4a67-9e71-3c21f0e8f18a'),
	('22a55059-bc3e-4a61-95c1-14005b1e1df9', 'BANAT 513190 (UFO KIDS)', 'BANAT_513190', 7700, '2026-01-08 10:53:21.5876+00', '2026-01-08 10:53:21.5876+00', '3b5e83e3-ada0-4019-a041-af6cb12b9dcd'),
	('ad3d82a8-1f03-45c2-80fe-e0dc7ffd431e', 'Magic Cell AA Battery', 'MAGIC_CELL_AA', 5000, '2025-12-29 10:45:21.95284+00', '2025-12-29 10:45:21.95284+00', 'c31aa63f-1318-41ea-b3b7-b6322328fceb'),
	('134dcb63-5d40-42b1-82b4-4c6b71b422ef', 'BANAT 514332 (CHARCOAL)', 'BANAT_514332', 7400, '2026-01-08 10:53:21.5876+00', '2026-01-08 10:53:21.5876+00', 'eda28db7-3427-4b7f-a6ea-6504213671bd'),
	('2a707b69-0f7f-4977-b354-a42f13bd5158', 'BANAT 515696 (MISWAK)', 'BANAT_515696', 7500, '2026-01-08 10:53:21.5876+00', '2026-01-08 10:53:21.5876+00', '02c5d509-4f84-4d50-921c-11e6422c76b1'),
	('561cd6dc-8f43-4a94-b343-a4a91560fcdb', 'Enrich Kunafa Jar', 'CONF-ENRICH-KUNAFA-JAR', 10000, '2025-12-29 10:45:21.95284+00', '2025-12-29 10:45:21.95284+00', 'd4552a21-983a-48b4-acb4-6322e652b721'),
	('1cf92d4a-0e37-4ea3-b087-f589842366e2', 'Banat 515986 (Sweepy Jr.)', 'BANAT_515986', 7700, '2025-12-29 10:45:21.95284+00', '2025-12-29 10:45:21.95284+00', '12489aca-1a63-4703-8131-2ef8c8a8f19a'),
	('adca64eb-5e89-444f-be1e-8727d1177015', 'Enrich Orange Jar', 'CONF-ENRICH-ORANGE-JAR', 5000, '2025-12-29 10:45:21.95284+00', '2025-12-29 10:45:21.95284+00', '4603d122-804b-4eae-916b-2846ea09ecb1'),
	('8fb05d4b-2390-4032-a771-66205d593ca2', 'Choco Eclairs', 'CONF-CHOCO-ECLAIRS', 1480, '2025-12-27 11:16:56.354074+00', '2026-02-09 06:22:37.668043+00', '4b8b9dcc-066d-4e3e-8f7d-3d01d008c500'),
	('bae0721b-4fd7-4b0d-b990-4b8eeb1c9ac8', 'Enrich Strawberry Jar', 'CONF-ENRICH-STRAWBERRY-JAR', 5000, '2025-12-29 10:45:21.95284+00', '2025-12-29 10:45:21.95284+00', '174bf9e7-b99f-4c69-b3d0-b57dbe9817de'),
	('a59c8b5e-a2e4-4678-bb1b-29682f3356e0', 'Enrich Strawberry Pouch', 'CONF-ENRICH-STRAWBERRY-POUCH', 5000, '2025-12-29 10:45:21.95284+00', '2025-12-29 10:45:21.95284+00', 'a6327399-dd9c-485a-b9b7-651644bb1d60'),
	('4f807e8c-dd2c-4703-bbc0-985d9c561d49', 'Hair Dye (25ml)', 'HAIR_DYE_25ML', 3002, '2025-12-29 10:45:21.95284+00', '2025-12-29 10:45:21.95284+00', 'ebe67a37-4163-4230-8693-30522adc8f7d'),
	('00cb5c16-9182-4a4b-9fcc-9c5b4d61ea6b', 'BANAT 511117 (DINO KIDS)', 'BANAT_511117', 7300, '2026-01-08 10:53:21.5876+00', '2026-01-08 10:53:21.5876+00', 'cae19350-6971-44bc-b718-8a890155160c'),
	('f66bcf43-54c9-40f7-8f9c-af59c0702176', 'BANAT 516198 (BAMBOO SALT)', 'BANAT_516198', 7700, '2026-01-08 10:53:21.5876+00', '2026-01-08 10:53:21.5876+00', 'f14c8f39-9715-4327-82f9-81144f381873'),
	('aab8d757-387e-4487-a363-5aee88cd66ce', 'BANAT 511185 (TRIACTION TOOBRIGHT)', 'BANAT_511185', 7300, '2026-01-08 10:53:21.5876+00', '2026-01-08 10:53:21.5876+00', '25c82ebd-9edd-471b-8769-308663143aae'),
	('323c69dd-d7ad-46c7-8256-418565ee2d96', 'BANAT 516266 (SENSIPLUS PURE SOFT)', 'BANAT_516266', 7700, '2026-01-08 10:53:21.5876+00', '2026-01-08 10:53:21.5876+00', 'cb302bdf-64c7-4716-8398-b7bcba532535'),
	('1323b5df-a5b7-4cc3-a2c9-6db62c5660b2', 'BANAT 511412 (TRIACTION TOOFRESH)', 'BANAT_511412', 7600, '2026-01-08 10:53:21.5876+00', '2026-01-08 10:53:21.5876+00', '2a924222-16ab-477c-b504-53b1df64af86'),
	('d65bc81c-4c2a-4586-8948-e57dd281ec86', 'Enrich Vanilla Jar', 'CONF-ENRICH-VANILLA-JAR', 5000, '2025-12-29 10:45:21.95284+00', '2025-12-29 10:45:21.95284+00', '7b1ef263-5d23-49cd-bee2-b1bcbd749520'),
	('9387e784-b00b-415b-b2bc-c9b1cdb0f42b', 'Enrich Vanilla Pouch', 'CONF-ENRICH-VANILLA-POUCH', 5000, '2025-12-29 10:45:21.95284+00', '2025-12-29 10:45:21.95284+00', '3f47e9f2-4c92-4ae9-a365-e4b2cba6b291'),
	('670a5668-f2cb-408b-b61d-1ae0060d033c', 'Fruit Lollipop', 'CONF-FRUIT-LOLLIPOP', 5000, '2025-12-29 10:45:21.95284+00', '2025-12-29 10:45:21.95284+00', '87cbfcfa-e4ad-4835-bc6d-26e4b3ac0d50'),
	('a041c6d5-36ab-48e4-9c88-21a4aa338931', 'Rainbow Lollipop ₹10', 'CONF-RAINBOW-LOLLIPOP-10', 100, '2026-01-12 11:24:50.984509+00', '2026-01-12 11:24:50.984509+00', '136cbae5-835c-4207-8dbb-f1d90eca3ce2'),
	('c67b6bf9-a2fd-41f3-833a-f4b544b273f0', 'VINSA 401 (1+1) - Carton (48x12=576 sets)', 'VINSA_401', 100, '2026-01-19 06:55:27.768286+00', '2026-01-19 06:55:27.768286+00', 'a5547993-93ed-4e3e-93bd-d741ed98d8f3'),
	('306a89fc-2fe4-4588-9ab5-82b918dc551d', 'VINSA PAC01 (25/-) - Carton (60 sheets x 12 packs)', 'PAC01', 100, '2026-01-19 06:22:38.878421+00', '2026-01-19 06:55:27.768286+00', '9b368e22-17b9-4901-a5bb-e8d24c1cd417'),
	('27d18a8f-df27-49cb-adf4-f3d53fd29649', 'VINSA PAE01 (25/-) - Carton (60 sheets x 12 packs)', 'PAE01', 100, '2026-01-19 06:19:29.983204+00', '2026-01-19 06:55:27.768286+00', '0cfa526f-326f-40f3-83d8-b455748fb653'),
	('4972e95f-0927-437d-9caa-020779ea4e33', 'VINSA PAE04 (25/-) - Carton (60 sheets x 12 packs)', 'PAE04', 100, '2026-01-19 06:55:27.768286+00', '2026-01-19 06:55:27.768286+00', 'b4ee1464-a318-4b60-bb8b-006ed705f0c1'),
	('343d7445-2178-4d8b-b4aa-7c0dce2d35eb', 'VINSA 105 (3+2) - Carton (24x12=288 sets)', 'VINSA_105', 100, '2026-01-19 06:55:27.768286+00', '2026-01-19 06:55:27.768286+00', 'e4bce538-dd19-4a8c-aff0-922f891c7fea'),
	('5425f6ed-d577-49e8-800f-0a2a3dd2cfa8', 'VINSA 808 (2+2) - Carton (24x12=288 sets)', 'VINSA_808', 100, '2026-01-19 06:55:27.768286+00', '2026-01-19 06:55:27.768286+00', 'f5d3980b-3326-48b8-8fb4-27f5addf6748'),
	('ff5a7a35-388e-42cb-a43f-d2ca0af9925e', 'BANAT 515665 (PRO 6240 2 PACK)', 'BANAT_515665', 7700, '2026-01-08 10:53:21.5876+00', '2026-01-08 10:53:21.5876+00', '98720167-bb8b-4907-b855-2f8cfb1187bc'),
	('7c8be630-a891-4385-b524-5b80d8cb06cb', 'BANAT 515825 (ULTRA WHITE BOXED)', 'BANAT_515825', 7300, '2026-01-08 10:53:21.5876+00', '2026-01-08 10:53:21.5876+00', '8af0c1c9-14e6-4151-a6b5-33a7596d447c'),
	('ecda6238-0108-497e-a98b-2725e3174873', 'BANAT 516181 (PRO 12540 ULTRASOFT)', 'BANAT_516181', 7700, '2026-01-08 10:53:21.5876+00', '2026-01-08 10:53:21.5876+00', 'd15e29d5-5f71-4303-9ca7-f897bce25004'),
	('78183e02-4c0e-40a7-8be4-03b6da5e2ac3', 'BANAT 522343 (TRIACTION WHITENESS)', 'BANAT_522343', 7700, '2026-01-08 10:53:21.5876+00', '2026-01-08 10:53:21.5876+00', '1a033fcf-d0a8-48c4-997d-f163de07ce8c'),
	('8de4c3af-0180-4722-bb6e-1659aa42b2ca', 'BANAT 525689 (JR. HOUR GLASS)', 'BANAT_525689', 7700, '2026-01-08 10:53:21.5876+00', '2026-01-08 10:53:21.5876+00', 'fb91a849-c7b1-4d47-9c51-b51e7b6f982f');


--
-- Data for Name: orders; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO "public"."orders" ("id", "order_number", "customer_name", "created_by", "status", "total_amount", "created_at", "updated_at", "paid_amount", "payment_status", "dispatched_quantity", "dispatch_status", "cancelled_at", "cancelled_by", "cancel_reason", "customer_id", "price_list_id", "customer_level_snapshot", "invoice_id", "invoice_status") VALUES
	('6a573543-8c23-4f85-a858-c500d1c5aba8', 'ORD-000148', 'BharathReddy', '507ffe10-d495-44de-95d4-6a85d426e955', 'draft', 24486.72, '2026-02-05 10:19:03.2807+00', '2026-02-06 10:29:31.203473+00', 10000.00, 'partial', 0, 'not_dispatched', NULL, NULL, NULL, '4b27b6ac-6829-468b-88b9-5345de902bdd', '949695db-7393-4867-87a9-cf8fde6e647e', 'ss', NULL, 'invoiced'),
	('968d44ab-8639-4817-8d98-f4974f79abe1', 'ORD-000166', 'AkhilReddy', '507ffe10-d495-44de-95d4-6a85d426e955', 'draft', 8960.00, '2026-02-06 15:52:08.787391+00', '2026-02-06 15:52:32.590207+00', 0.00, 'unpaid', 0, 'not_dispatched', NULL, NULL, NULL, 'be840922-1ee9-4306-a243-3379be6d9ea5', 'b7131e5e-e961-4fd3-9b91-046bb1953a5b', 'cf', NULL, 'invoiced'),
	('ec630255-078b-4244-b9b1-b13b83a15f6a', 'ORD-000180', 'AkhilReddy', '507ffe10-d495-44de-95d4-6a85d426e955', 'draft', 1753.28, '2026-02-09 05:27:48.419218+00', '2026-02-09 06:23:26.591589+00', 840.94, 'partial', 3520, 'dispatched', NULL, NULL, NULL, 'be840922-1ee9-4306-a243-3379be6d9ea5', '949695db-7393-4867-87a9-cf8fde6e647e', 'cf', NULL, 'invoiced'),
	('441c99ea-7d2a-4c5a-ba2b-f3b32fb0e29d', 'ORD-000167', 'AkhilReddy', '507ffe10-d495-44de-95d4-6a85d426e955', 'draft', 228.56, '2026-02-06 15:53:14.329514+00', '2026-02-06 15:53:35.130572+00', 0.00, 'unpaid', 0, 'not_dispatched', NULL, NULL, NULL, 'be840922-1ee9-4306-a243-3379be6d9ea5', '949695db-7393-4867-87a9-cf8fde6e647e', 'cf', NULL, 'invoiced'),
	('cd37d3bc-1a52-4a5f-ab4c-910a0065ef65', 'ORD-000175', 'AkhilReddy', '507ffe10-d495-44de-95d4-6a85d426e955', 'draft', 1972.44, '2026-02-07 06:53:07.097323+00', '2026-02-07 06:56:01.370467+00', 0.00, 'unpaid', 0, 'not_dispatched', NULL, NULL, NULL, 'be840922-1ee9-4306-a243-3379be6d9ea5', '949695db-7393-4867-87a9-cf8fde6e647e', 'cf', NULL, 'invoiced'),
	('099c5144-6f60-444f-8a7f-cced31605e74', 'ORD-000174', 'AkhilReddy', '507ffe10-d495-44de-95d4-6a85d426e955', 'draft', 7217.64, '2026-02-07 06:49:25.535469+00', '2026-02-10 06:19:50.379626+00', 0.00, 'unpaid', 0, 'not_dispatched', NULL, NULL, NULL, 'be840922-1ee9-4306-a243-3379be6d9ea5', 'b7131e5e-e961-4fd3-9b91-046bb1953a5b', 'cf', NULL, 'not_invoiced'),
	('e7e9949f-04cc-43b5-ad3c-a2547f8c41bb', 'ORD-000173', 'AkhilReddy', '507ffe10-d495-44de-95d4-6a85d426e955', 'draft', 5017.60, '2026-02-07 06:36:07.26845+00', '2026-02-07 06:43:40.989136+00', 0.00, 'unpaid', 0, 'not_dispatched', NULL, NULL, NULL, 'be840922-1ee9-4306-a243-3379be6d9ea5', 'b7131e5e-e961-4fd3-9b91-046bb1953a5b', 'cf', NULL, 'invoiced'),
	('4b133052-09f6-4880-b1e9-571acad84d88', 'ORD-000176', 'AkhilReddy', '507ffe10-d495-44de-95d4-6a85d426e955', 'draft', 4972.80, '2026-02-07 07:07:30.302297+00', '2026-02-07 07:08:40.099941+00', 0.00, 'unpaid', 0, 'not_dispatched', NULL, NULL, NULL, 'be840922-1ee9-4306-a243-3379be6d9ea5', 'b7131e5e-e961-4fd3-9b91-046bb1953a5b', 'cf', NULL, 'invoiced'),
	('c8a62381-0aa2-4df8-8a61-ef92c4a756f9', 'ORD-000178', 'AkhilReddy', '507ffe10-d495-44de-95d4-6a85d426e955', 'draft', 88532.40, '2026-02-07 07:37:17.464898+00', '2026-02-07 07:37:18.366606+00', 0.00, 'unpaid', 0, 'not_dispatched', NULL, NULL, NULL, 'be840922-1ee9-4306-a243-3379be6d9ea5', '949695db-7393-4867-87a9-cf8fde6e647e', 'cf', NULL, 'not_invoiced'),
	('1a650c75-546b-49a7-bbf6-04ea062c4013', 'ORD-000172', 'AkhilReddy', '507ffe10-d495-44de-95d4-6a85d426e955', 'draft', 44017.92, '2026-02-07 06:25:03.027215+00', '2026-02-07 06:29:50.804909+00', 0.00, 'unpaid', 0, 'not_dispatched', NULL, NULL, NULL, 'be840922-1ee9-4306-a243-3379be6d9ea5', '949695db-7393-4867-87a9-cf8fde6e647e', 'cf', NULL, 'invoiced'),
	('38100ac5-34c9-4f9e-b12e-fa718f5bb480', 'ORD-000181', 'ChintuGoud', '507ffe10-d495-44de-95d4-6a85d426e955', 'draft', 29088.00, '2026-02-09 06:25:43.017797+00', '2026-02-09 06:26:58.800119+00', 20000.00, 'partial', 1800, 'dispatched', NULL, NULL, NULL, 'd38586d1-bc1f-4888-b18f-b4e9ab5b7cb4', 'b7131e5e-e961-4fd3-9b91-046bb1953a5b', 'dbr', NULL, 'invoiced'),
	('c3afd7b6-4030-4875-ab96-dee3dab2a2e8', 'ORD-000179', 'AkhilReddy', '507ffe10-d495-44de-95d4-6a85d426e955', 'draft', 45596.16, '2026-02-07 08:07:09.342967+00', '2026-02-07 09:14:02.614717+00', 0.00, 'unpaid', 0, 'not_dispatched', NULL, NULL, NULL, 'be840922-1ee9-4306-a243-3379be6d9ea5', '949695db-7393-4867-87a9-cf8fde6e647e', 'cf', NULL, 'invoiced'),
	('8abe9b7e-6a86-4411-b585-da6cf30260b4', 'ORD-000177', 'BharathReddy', '507ffe10-d495-44de-95d4-6a85d426e955', 'draft', 6850.11, '2026-02-07 07:10:05.209194+00', '2026-02-07 07:13:26.380229+00', 0.00, 'unpaid', 0, 'not_dispatched', NULL, NULL, NULL, '4b27b6ac-6829-468b-88b9-5345de902bdd', '949695db-7393-4867-87a9-cf8fde6e647e', 'ss', NULL, 'invoiced'),
	('fd20ca83-eb31-46e9-ab05-c648236f6a31', 'ORD-000182', 'AkhilReddy', '507ffe10-d495-44de-95d4-6a85d426e955', 'draft', 3506.56, '2026-02-09 10:47:23.320931+00', '2026-02-10 06:13:33.017791+00', 0.00, 'unpaid', 0, 'not_dispatched', NULL, NULL, NULL, 'be840922-1ee9-4306-a243-3379be6d9ea5', '949695db-7393-4867-87a9-cf8fde6e647e', 'cf', NULL, 'not_invoiced'),
	('25c375f3-6818-4a57-9e7b-07e57c2f5437', 'ORD-000185', 'BharathReddy', '507ffe10-d495-44de-95d4-6a85d426e955', 'draft', 19853.21, '2026-02-10 06:12:02.29219+00', '2026-02-10 06:37:44.199911+00', 0.00, 'unpaid', 0, 'not_dispatched', NULL, NULL, NULL, '4b27b6ac-6829-468b-88b9-5345de902bdd', 'b7131e5e-e961-4fd3-9b91-046bb1953a5b', 'ss', NULL, 'not_invoiced');


--
-- Data for Name: inventory_transactions; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- Data for Name: invoices; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO "public"."invoices" ("id", "invoice_number", "order_id", "gst_type", "subtotal", "gst_amount", "total_amount", "status", "created_at", "paid_amount", "balance_due", "payment_status", "discount_type", "discount_value", "discount_amount", "gst_rate", "category_name", "updated_at") VALUES
	('dc7544f4-e992-4e45-a7b0-7579558b12fa', 'INV-000001', '6a573543-8c23-4f85-a858-c500d1c5aba8', 'IGST', 4750.00, 855.00, 5605.00, 'pending', '2026-02-06 10:29:31.203473+00', 0, 0, 'unpaid', NULL, NULL, NULL, 18.00, 'Batteries', '2026-02-06 10:29:31.203473+00'),
	('f31532c0-ea97-465b-baf9-c87ef8ebcb12', 'INV-000002', '6a573543-8c23-4f85-a858-c500d1c5aba8', 'IGST', 7252.80, 1305.50, 8558.30, 'pending', '2026-02-06 10:29:31.203473+00', 0, 0, 'unpaid', NULL, NULL, NULL, 18.00, 'Hair Dye', '2026-02-06 10:29:31.203473+00'),
	('fb420b2b-9a1d-4bf7-81bc-14ecd2744b86', 'INV-000003', '6a573543-8c23-4f85-a858-c500d1c5aba8', 'IGST', 1883.36, 94.17, 1977.53, 'pending', '2026-02-06 10:29:31.203473+00', 0, 0, 'unpaid', NULL, NULL, NULL, 5.00, 'Confectionery', '2026-02-06 10:29:31.203473+00'),
	('6c997c93-8580-4368-bb28-3cd7976e96c0', 'INV-000004', '6a573543-8c23-4f85-a858-c500d1c5aba8', 'IGST', 10600.56, 530.03, 11130.59, 'pending', '2026-02-06 10:29:31.203473+00', 0, 0, 'unpaid', NULL, NULL, NULL, 5.00, 'Toothbrushes (Banat)', '2026-02-06 10:29:31.203473+00'),
	('5974c8e3-a23a-44df-997b-dfcfcfb3663f', 'INV-000005', '968d44ab-8639-4817-8d98-f4974f79abe1', 'IGST', 4480.00, 806.40, 5286.40, 'pending', '2026-02-06 15:52:32.590207+00', 0, 0, 'unpaid', NULL, NULL, NULL, 18.00, 'Batteries', '2026-02-06 15:52:32.590207+00'),
	('bf0e160a-5034-4969-a00f-f9682c332a68', 'INV-000006', '441c99ea-7d2a-4c5a-ba2b-f3b32fb0e29d', 'IGST', 114.28, 5.71, 119.99, 'pending', '2026-02-06 15:53:35.130572+00', 0, 0, 'unpaid', NULL, NULL, NULL, 5.00, 'Confectionery', '2026-02-06 15:53:35.130572+00'),
	('eea101d9-0fbf-4bed-bde8-27620e6633db', 'INV-000007', '1a650c75-546b-49a7-bbf6-04ea062c4013', 'IGST', 34588.80, 1729.44, 36318.24, 'pending', '2026-02-07 06:29:50.804909+00', 0, 0, 'unpaid', NULL, NULL, NULL, 5.00, 'Paper Sheets (Vinsa)', '2026-02-07 06:29:50.804909+00'),
	('f14a169c-9c7e-43cb-8e5c-c94475aeaa05', 'INV-000008', 'e7e9949f-04cc-43b5-ad3c-a2547f8c41bb', 'IGST', 4972.80, 895.10, 5867.90, 'pending', '2026-02-07 06:43:40.989136+00', 0, 0, 'unpaid', NULL, NULL, NULL, 18.00, 'Batteries', '2026-02-07 06:43:40.989136+00'),
	('9b99b634-70b7-456c-843d-b1c2eb4fedb3', 'INV-000009', 'cd37d3bc-1a52-4a5f-ab4c-910a0065ef65', 'IGST', 1862.86, 93.14, 1956.00, 'pending', '2026-02-07 06:56:01.370467+00', 0, 0, 'unpaid', NULL, NULL, NULL, 5.00, 'Confectionery', '2026-02-07 06:56:01.370467+00'),
	('1b458237-557d-48b5-9459-0357a9677c4a', 'INV-000010', '4b133052-09f6-4880-b1e9-571acad84d88', 'IGST', 4972.80, 895.10, 5867.90, 'pending', '2026-02-07 07:08:40.099941+00', 0, 0, 'unpaid', NULL, NULL, NULL, 18.00, 'Batteries', '2026-02-07 07:08:40.099941+00'),
	('ed1e50f7-e257-4d26-8a92-08315eb4c500', 'INV-000011', '8abe9b7e-6a86-4411-b585-da6cf30260b4', 'IGST', 4750.00, 855.00, 5605.00, 'pending', '2026-02-07 07:13:26.380229+00', 0, 0, 'unpaid', NULL, NULL, NULL, 18.00, 'Batteries', '2026-02-07 07:13:26.380229+00'),
	('4c8ba48c-1b82-41ba-814c-4c2729c3b1fa', 'INV-000012', '8abe9b7e-6a86-4411-b585-da6cf30260b4', 'IGST', 181.32, 32.64, 213.96, 'pending', '2026-02-07 07:13:26.380229+00', 0, 0, 'unpaid', NULL, NULL, NULL, 18.00, 'Hair Dye', '2026-02-07 07:13:26.380229+00'),
	('843f15b8-5161-4d65-a430-d4dcb4417327', 'INV-000013', '8abe9b7e-6a86-4411-b585-da6cf30260b4', 'IGST', 1918.79, 95.94, 2014.73, 'pending', '2026-02-07 07:13:26.380229+00', 0, 0, 'unpaid', NULL, NULL, NULL, 5.00, 'Confectionery', '2026-02-07 07:13:26.380229+00'),
	('4c2b8d22-4e90-4321-a6ed-fb81a4d870c4', 'INV-000014', 'c3afd7b6-4030-4875-ab96-dee3dab2a2e8', 'IGST', 45596.16, 2279.81, 47875.97, 'pending', '2026-02-07 09:14:02.614717+00', 0, 0, 'unpaid', NULL, NULL, NULL, 5.00, 'Paper Sheets (Vinsa)', '2026-02-07 09:14:02.614717+00'),
	('214a6fe9-5fc2-4134-9745-ba768d1da4c7', 'INV-000015', 'ec630255-078b-4244-b9b1-b13b83a15f6a', 'IGST', 1753.28, 87.66, 1840.94, 'pending', '2026-02-09 05:29:02.238661+00', 0, 0, 'unpaid', NULL, NULL, NULL, 5.00, 'Confectionery', '2026-02-09 05:29:02.238661+00'),
	('9eb5ae55-f4c5-440a-ae3c-427ef38953e5', 'INV-000016', '38100ac5-34c9-4f9e-b12e-fa718f5bb480', 'IGST', 29088.00, 5235.84, 34323.84, 'pending', '2026-02-09 06:25:49.812449+00', 0, 0, 'unpaid', NULL, NULL, NULL, 18.00, 'Hair Dye', '2026-02-09 06:25:49.812449+00');


--
-- Data for Name: order_items; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO "public"."order_items" ("id", "order_id", "inventory_item_id", "quantity", "unit_price", "created_at", "order_uom_id", "base_quantity", "pcs_per_jar_snapshot", "jar_per_carton_snapshot") VALUES
	('9fd4651c-ebe3-4543-a097-0202fb2409e3', 'cd37d3bc-1a52-4a5f-ab4c-910a0065ef65', 'b92114a2-1097-4788-ad0b-3978618d70ed', 1, 1753.28, '2026-02-07 06:53:07.465425+00', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', NULL, NULL, 16),
	('a79fd2bb-2931-4363-b21d-6d3628a9bf64', '4b133052-09f6-4880-b1e9-571acad84d88', 'ad3d82a8-1f03-45c2-80fe-e0dc7ffd431e', 1, 4480.00, '2026-02-07 07:07:30.403566+00', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', NULL, NULL, 10),
	('cd5fa707-1bfe-496f-95ed-927738f1ff68', '4b133052-09f6-4880-b1e9-571acad84d88', 'ad3d82a8-1f03-45c2-80fe-e0dc7ffd431e', 1, 44.80, '2026-02-07 07:08:17.250022+00', '844630ab-7125-4b0f-b5f1-1d7c1826fe67', NULL, NULL, 10),
	('6d4b7a4f-eab5-46b1-8d5a-c8d49b8aeb0b', '8abe9b7e-6a86-4411-b585-da6cf30260b4', 'ddeec3e7-8edc-438f-9992-08ba677e0beb', 1, 112.87, '2026-02-07 07:10:05.800924+00', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, 220),
	('d57ee6b4-ac0a-426f-b552-cc38467c6a8c', '8abe9b7e-6a86-4411-b585-da6cf30260b4', '4f807e8c-dd2c-4703-bbc0-985d9c561d49', 1, 181.32, '2026-02-07 07:12:20.528715+00', '0cdfcea9-1c35-446f-9487-621317d6f0c7', NULL, NULL, 12),
	('c644f6c1-52dd-4fdc-bdae-35a859a0208c', 'c8a62381-0aa2-4df8-8a61-ef92c4a756f9', '343d7445-2178-4d8b-b4aa-7c0dce2d35eb', 1, 25159.68, '2026-02-07 07:37:17.995303+00', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', NULL, NULL, 16),
	('4d574af5-84eb-44f6-bbe8-b8c63ef9aaad', 'c8a62381-0aa2-4df8-8a61-ef92c4a756f9', '5425f6ed-d577-49e8-800f-0a2a3dd2cfa8', 1, 20436.48, '2026-02-07 07:37:18.156028+00', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', NULL, NULL, 16),
	('76b902f7-f2ac-4436-8e9b-daae1134caef', '6a573543-8c23-4f85-a858-c500d1c5aba8', '041df962-7081-45aa-afbc-3c551227523a', 1, 1883.36, '2026-02-05 10:19:03.822398+00', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', NULL, 220, 16),
	('2cd732a2-c224-4f72-b7b0-afba068e41b1', 'c8a62381-0aa2-4df8-8a61-ef92c4a756f9', '27d18a8f-df27-49cb-adf4-f3d53fd29649', 1, 9172.80, '2026-02-07 07:37:18.298136+00', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', NULL, NULL, 16),
	('814fd408-bb3b-4b9a-8411-967be0b3956b', 'c3afd7b6-4030-4875-ab96-dee3dab2a2e8', '5425f6ed-d577-49e8-800f-0a2a3dd2cfa8', 1, 20436.48, '2026-02-07 08:07:09.78006+00', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', NULL, NULL, 16),
	('a7297458-b37a-45b4-a917-1b4d7849fb80', '38100ac5-34c9-4f9e-b12e-fa718f5bb480', '4f807e8c-dd2c-4703-bbc0-985d9c561d49', 150, 193.92, '2026-02-09 06:25:43.139349+00', '0cdfcea9-1c35-446f-9487-621317d6f0c7', NULL, NULL, 12),
	('ca32877e-8d7f-4e31-ae4c-a5d4f46898a0', 'fd20ca83-eb31-46e9-ab05-c648236f6a31', '8fb05d4b-2390-4032-a771-66205d593ca2', 1, 1753.28, '2026-02-09 10:47:23.866689+00', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', NULL, NULL, 16),
	('b57332b9-ec66-4599-be6d-60ed2a3a0631', '25c375f3-6818-4a57-9e7b-07e57c2f5437', '4f807e8c-dd2c-4703-bbc0-985d9c561d49', 1, 7252.80, '2026-02-10 06:15:45.591034+00', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', NULL, NULL, 40),
	('002dd6d5-c398-4dcd-a326-d2e9c313e3e3', '441c99ea-7d2a-4c5a-ba2b-f3b32fb0e29d', '041df962-7081-45aa-afbc-3c551227523a', 1, 114.28, '2026-02-06 15:53:14.731977+00', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, 220),
	('f3b2a965-6ab9-4a9b-bcb6-b069228719eb', '1a650c75-546b-49a7-bbf6-04ea062c4013', 'c67b6bf9-a2fd-41f3-833a-f4b544b273f0', 1, 9429.12, '2026-02-07 06:25:03.48076+00', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', NULL, NULL, 16),
	('b56b97d6-62d2-4d85-ade9-8f426747975e', 'e7e9949f-04cc-43b5-ad3c-a2547f8c41bb', 'ad3d82a8-1f03-45c2-80fe-e0dc7ffd431e', 1, 448.00, '2026-02-07 06:36:07.486813+00', '0cdfcea9-1c35-446f-9487-621317d6f0c7', NULL, NULL, 10),
	('9177a939-0e24-4ce4-8c00-470c192dbafc', '25c375f3-6818-4a57-9e7b-07e57c2f5437', 'ad3d82a8-1f03-45c2-80fe-e0dc7ffd431e', 1, 4750.00, '2026-02-10 06:28:12.262747+00', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', NULL, NULL, 10),
	('103ea2a8-8db8-4ae6-9683-7f1667e96e03', '25c375f3-6818-4a57-9e7b-07e57c2f5437', '9c287759-a40b-4aab-8bae-c372aca079a3', 1, 122.61, '2026-02-10 06:37:44.199911+00', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, 220),
	('544af20b-d4ad-47e6-95eb-361e8e3ac19c', 'cd37d3bc-1a52-4a5f-ab4c-910a0065ef65', 'b92114a2-1097-4788-ad0b-3978618d70ed', 1, 109.58, '2026-02-07 06:53:07.54872+00', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, 220),
	('66421f71-c6b9-4f88-bb26-4029d43c153f', '4b133052-09f6-4880-b1e9-571acad84d88', 'ad3d82a8-1f03-45c2-80fe-e0dc7ffd431e', 1, 448.00, '2026-02-07 07:07:30.496824+00', '0cdfcea9-1c35-446f-9487-621317d6f0c7', NULL, NULL, 10),
	('673b5d61-4554-47c8-a8b2-aac1b31a0c03', '8abe9b7e-6a86-4411-b585-da6cf30260b4', 'ddeec3e7-8edc-438f-9992-08ba677e0beb', 1, 1805.92, '2026-02-07 07:10:05.692604+00', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', NULL, NULL, 16),
	('16f19318-0117-461a-861e-dde48cb44ff0', '8abe9b7e-6a86-4411-b585-da6cf30260b4', 'ad3d82a8-1f03-45c2-80fe-e0dc7ffd431e', 1, 4750.00, '2026-02-07 07:12:06.933622+00', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', NULL, NULL, 10),
	('8a0d4bc2-51e9-4ae1-82d8-ba0c7f5af6e9', 'c8a62381-0aa2-4df8-8a61-ef92c4a756f9', 'bb1dfec1-5446-4646-bfab-2af9fba2c2c4', 1, 9429.12, '2026-02-07 07:37:17.897037+00', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', NULL, NULL, 16),
	('44f7170a-2b54-4192-8784-bb0cad93ea50', 'c8a62381-0aa2-4df8-8a61-ef92c4a756f9', 'c67b6bf9-a2fd-41f3-833a-f4b544b273f0', 1, 9429.12, '2026-02-07 07:37:18.079034+00', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', NULL, NULL, 16),
	('81e07fed-1979-4d21-9a96-c92825cf7a92', 'c8a62381-0aa2-4df8-8a61-ef92c4a756f9', '306a89fc-2fe4-4588-9ab5-82b918dc551d', 1, 5732.40, '2026-02-07 07:37:18.226695+00', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', NULL, NULL, 16),
	('0c8239f7-907d-459a-b7bc-98bf43efccba', 'c8a62381-0aa2-4df8-8a61-ef92c4a756f9', '4972e95f-0927-437d-9caa-020779ea4e33', 1, 9172.80, '2026-02-07 07:37:18.366606+00', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', NULL, NULL, 16),
	('a66a3af9-d616-4680-a27d-35ecee11b96d', 'c3afd7b6-4030-4875-ab96-dee3dab2a2e8', '343d7445-2178-4d8b-b4aa-7c0dce2d35eb', 1, 25159.68, '2026-02-07 08:07:09.676866+00', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', NULL, NULL, 16),
	('a13a3d7e-c860-47db-b51b-d49ca9d38adc', '6a573543-8c23-4f85-a858-c500d1c5aba8', 'ad3d82a8-1f03-45c2-80fe-e0dc7ffd431e', 1, 4750.00, '2026-02-05 10:19:03.725674+00', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', NULL, NULL, NULL),
	('b9dde456-95fe-4353-94ec-3cf034b59079', '6a573543-8c23-4f85-a858-c500d1c5aba8', '7c8be630-a891-4385-b524-5b80d8cb06cb', 1, 10600.56, '2026-02-05 10:19:03.891785+00', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', NULL, NULL, NULL),
	('79e5d1e7-4819-4438-b38c-6e7cbe5fdcaf', '6a573543-8c23-4f85-a858-c500d1c5aba8', '4f807e8c-dd2c-4703-bbc0-985d9c561d49', 1, 7252.80, '2026-02-05 10:19:03.969374+00', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', NULL, NULL, NULL),
	('db3adb25-83d0-4a3d-b913-3f685b7cb194', 'ec630255-078b-4244-b9b1-b13b83a15f6a', '8fb05d4b-2390-4032-a771-66205d593ca2', 1, 1753.28, '2026-02-09 05:27:49.275665+00', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', NULL, NULL, 16),
	('af00647e-f62d-4f6e-a7bd-b2ece887ac4d', '968d44ab-8639-4817-8d98-f4974f79abe1', 'ad3d82a8-1f03-45c2-80fe-e0dc7ffd431e', 1, 4480.00, '2026-02-06 15:52:08.951211+00', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', NULL, NULL, 10),
	('6f2568c2-1d51-4360-8dd9-82c6732fd981', '1a650c75-546b-49a7-bbf6-04ea062c4013', '343d7445-2178-4d8b-b4aa-7c0dce2d35eb', 1, 25159.68, '2026-02-07 06:25:03.410059+00', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', NULL, NULL, 16),
	('713781fd-31c1-4a34-9103-9ec432605dae', 'e7e9949f-04cc-43b5-ad3c-a2547f8c41bb', 'ad3d82a8-1f03-45c2-80fe-e0dc7ffd431e', 1, 4480.00, '2026-02-07 06:36:07.36026+00', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', NULL, NULL, 10),
	('c1773989-664c-4c01-80d0-316acb239c33', 'e7e9949f-04cc-43b5-ad3c-a2547f8c41bb', 'ad3d82a8-1f03-45c2-80fe-e0dc7ffd431e', 1, 44.80, '2026-02-07 06:36:07.619956+00', '844630ab-7125-4b0f-b5f1-1d7c1826fe67', NULL, NULL, 10),
	('4a0aa763-d786-423e-abf7-3cf4bbaa95e6', 'fd20ca83-eb31-46e9-ab05-c648236f6a31', '8fb05d4b-2390-4032-a771-66205d593ca2', 1, 1753.28, '2026-02-10 06:13:33.017791+00', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', NULL, NULL, 16),
	('8cfeba13-60a4-4539-8998-44b1b1518957', '25c375f3-6818-4a57-9e7b-07e57c2f5437', '4f807e8c-dd2c-4703-bbc0-985d9c561d49', 1, 7252.80, '2026-02-10 06:15:29.839647+00', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', NULL, NULL, 40),
	('a727b2c7-b63c-4653-8447-ca46a5910804', '099c5144-6f60-444f-8a7f-cced31605e74', '4f807e8c-dd2c-4703-bbc0-985d9c561d49', 1, 7041.60, '2026-02-10 06:19:08.644592+00', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', NULL, NULL, 40),
	('65cfef57-1454-454e-8002-b3e4431c2889', '099c5144-6f60-444f-8a7f-cced31605e74', '4f807e8c-dd2c-4703-bbc0-985d9c561d49', 1, 176.04, '2026-02-10 06:19:50.379626+00', '0cdfcea9-1c35-446f-9487-621317d6f0c7', NULL, NULL, 12),
	('c0e62a2d-5c90-4476-9cfd-8df3ad12d825', '25c375f3-6818-4a57-9e7b-07e57c2f5437', 'ad3d82a8-1f03-45c2-80fe-e0dc7ffd431e', 1, 475.00, '2026-02-10 06:28:23.047811+00', '0cdfcea9-1c35-446f-9487-621317d6f0c7', NULL, NULL, 10);


--
-- Data for Name: invoice_items; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO "public"."invoice_items" ("id", "invoice_id", "order_item_id", "sku", "product_name", "hsn_sac", "mrp", "cartons", "jar_per_carton", "pcs_per_jar", "qty_pcs", "jar_price", "carton_price", "line_subtotal", "gst_percent", "gst_line_amount", "line_total", "created_at", "uom_code") VALUES
	('57cca32e-a245-4bbc-aaca-75ea9f3141d8', 'ed1e50f7-e257-4d26-8a92-08315eb4c500', '16f19318-0117-461a-861e-dde48cb44ff0', 'MAGIC_CELL_AA', 'Magic Cell AA Battery', '', 0, 1, 10, 1, 10, 475.0000000000000000, 4750.00, 4750.00, 18.00, 855.00, 5605.00, '2026-02-07 07:13:26.380229+00', 'CARTON'),
	('e7ea735d-4271-44de-b988-d2e25c9b8ec5', '4c8ba48c-1b82-41ba-814c-4c2729c3b1fa', 'd57ee6b4-ac0a-426f-b552-cc38467c6a8c', 'HAIR_DYE_25ML', 'Hair Dye (25ml)', '', 0, 1, 12, 1, 12, 15.1100000000000000, 181.32, 181.32, 18.00, 32.64, 213.96, '2026-02-07 07:13:26.380229+00', 'BOX'),
	('5ae02e0b-db64-43b8-b90d-5e42155e3cfa', '843f15b8-5161-4d65-a430-d4dcb4417327', '6d4b7a4f-eab5-46b1-8d5a-c8d49b8aeb0b', 'CONF-COFFEE-CANDY', 'Coffee Candy', '', 0, 1, 220, 1, 220, 0.51304545454545454545, 112.87, 112.87, 5.00, 5.64, 118.51, '2026-02-07 07:13:26.380229+00', 'JAR'),
	('ae6f9166-64de-4238-a5ce-23eb346ccaab', '843f15b8-5161-4d65-a430-d4dcb4417327', '673b5d61-4554-47c8-a8b2-aac1b31a0c03', 'CONF-COFFEE-CANDY', 'Coffee Candy', '', 0, 1, 16, 1, 16, 112.8700000000000000, 1805.92, 1805.92, 5.00, 90.30, 1896.22, '2026-02-07 07:13:26.380229+00', 'CARTON'),
	('15c219cb-2c1b-4456-a8ac-7bf0308e051b', '214a6fe9-5fc2-4134-9745-ba768d1da4c7', 'db3adb25-83d0-4a3d-b913-3f685b7cb194', 'CONF-CHOCO-ECLAIRS', 'Choco Eclairs', '', 0, 1, 16, 1, 16, 109.5800000000000000, 1753.28, 1753.28, 5.00, 87.66, 1840.94, '2026-02-09 05:29:02.238661+00', 'CARTON'),
	('c5974a18-e6cf-41ca-9940-0b249388b717', '4c2b8d22-4e90-4321-a6ed-fb81a4d870c4', '814fd408-bb3b-4b9a-8411-967be0b3956b', 'VINSA_808', 'VINSA 808 (2+2) - Carton (24x12=288 sets)', '', 0, 1, 16, 1, 16, 1277.2800000000000000, 20436.48, 20436.48, 5.00, 1021.82, 21458.30, '2026-02-07 09:14:02.614717+00', 'CARTON'),
	('c70edc30-0565-4dfc-9659-bb25c2e77f88', '4c2b8d22-4e90-4321-a6ed-fb81a4d870c4', 'a66a3af9-d616-4680-a27d-35ecee11b96d', 'VINSA_105', 'VINSA 105 (3+2) - Carton (24x12=288 sets)', '', 0, 1, 16, 1, 16, 1572.4800000000000000, 25159.68, 25159.68, 5.00, 1257.98, 26417.66, '2026-02-07 09:14:02.614717+00', 'CARTON'),
	('ac09a81f-b321-4399-9262-d7b592de1ce8', '9eb5ae55-f4c5-440a-ae3c-427ef38953e5', 'a7297458-b37a-45b4-a917-1b4d7849fb80', 'HAIR_DYE_25ML', 'Hair Dye (25ml)', '', 0, 150, 12, 1, 1800, 16.1600000000000000, 193.92, 29088.00, 18.00, 5235.84, 34323.84, '2026-02-09 06:25:49.812449+00', 'BOX'),
	('0b0ae543-67bf-44a4-a2d2-3378a95ad02d', 'dc7544f4-e992-4e45-a7b0-7579558b12fa', 'a13a3d7e-c860-47db-b51b-d49ca9d38adc', 'MAGIC_CELL_AA', 'Magic Cell AA Battery', '', 0, 1, 10, 1, 10, 475.0000000000000000, 4750.00, 4750.00, 18.00, 855.00, 5605.00, '2026-02-06 10:29:31.203473+00', 'CARTON'),
	('4e9387f5-7c43-48ec-879e-81c8e0dc1838', 'f31532c0-ea97-465b-baf9-c87ef8ebcb12', '79e5d1e7-4819-4438-b38c-6e7cbe5fdcaf', 'HAIR_DYE_25ML', 'Hair Dye (25ml)', '', 0, 1, 40, 1, 40, 181.3200000000000000, 7252.80, 7252.80, 18.00, 1305.50, 8558.30, '2026-02-06 10:29:31.203473+00', 'CARTON'),
	('46a60d5a-7350-4f75-9a48-2002d2c550f6', 'fb420b2b-9a1d-4bf7-81bc-14ecd2744b86', '76b902f7-f2ac-4436-8e9b-daae1134caef', 'CONF-JUICY-STRAWBERRY', 'Juicy Strawberry', '', 0, 1, 16, 1, 16, 117.7100000000000000, 1883.36, 1883.36, 5.00, 94.17, 1977.53, '2026-02-06 10:29:31.203473+00', 'CARTON'),
	('d427f8db-19f0-4364-8c83-abec89b93d3f', '6c997c93-8580-4368-bb28-3cd7976e96c0', 'b9dde456-95fe-4353-94ec-3cf034b59079', 'BANAT_515825', 'BANAT 515825 (ULTRA WHITE BOXED)', '', 0, 1, 1, 1, 1, 10600.5600000000000000, 10600.56, 10600.56, 5.00, 530.03, 11130.59, '2026-02-06 10:29:31.203473+00', 'CARTON'),
	('a79e4247-83f0-4e7f-aa0e-2fa0c7c6d1bc', '5974c8e3-a23a-44df-997b-dfcfcfb3663f', 'af00647e-f62d-4f6e-a7bd-b2ece887ac4d', 'MAGIC_CELL_AA', 'Magic Cell AA Battery', '', 0, 1, 10, 1, 10, 448.0000000000000000, 4480.00, 4480.00, 18.00, 806.40, 5286.40, '2026-02-06 15:52:32.590207+00', 'CARTON'),
	('55e69457-39cd-45ec-9c4a-28b27a9a3c68', 'bf0e160a-5034-4969-a00f-f9682c332a68', '002dd6d5-c398-4dcd-a326-d2e9c313e3e3', 'CONF-JUICY-STRAWBERRY', 'Juicy Strawberry', '', 0, 1, 220, 1, 220, 0.51945454545454545455, 114.28, 114.28, 5.00, 5.71, 119.99, '2026-02-06 15:53:35.130572+00', 'JAR'),
	('3a77c83e-71cd-41b2-b742-3ac3eb279b03', 'eea101d9-0fbf-4bed-bde8-27620e6633db', 'f3b2a965-6ab9-4a9b-bcb6-b069228719eb', 'VINSA_401', 'VINSA 401 (1+1) - Carton (48x12=576 sets)', '', 0, 1, 16, 1, 16, 589.3200000000000000, 9429.12, 9429.12, 5.00, 471.46, 9900.58, '2026-02-07 06:29:50.804909+00', 'CARTON'),
	('a797e455-4bec-40fd-8350-2a48701b8731', 'eea101d9-0fbf-4bed-bde8-27620e6633db', '6f2568c2-1d51-4360-8dd9-82c6732fd981', 'VINSA_105', 'VINSA 105 (3+2) - Carton (48x12=576 sets)', '', 0, 1, 16, 1, 16, 1572.4800000000000000, 25159.68, 25159.68, 5.00, 1257.98, 26417.66, '2026-02-07 06:29:50.804909+00', 'CARTON'),
	('1b61bbc0-d19a-4798-b4d6-7eee3f8f8566', 'f14a169c-9c7e-43cb-8e5c-c94475aeaa05', 'b56b97d6-62d2-4d85-ade9-8f426747975e', 'MAGIC_CELL_AA', 'Magic Cell AA Battery', '', 0, 1, 10, 1, 10, 44.8000000000000000, 448.00, 448.00, 18.00, 80.64, 528.64, '2026-02-07 06:43:40.989136+00', 'BOX'),
	('51f740d0-9ae9-4c4f-96cb-d01a45a96e08', 'f14a169c-9c7e-43cb-8e5c-c94475aeaa05', '713781fd-31c1-4a34-9103-9ec432605dae', 'MAGIC_CELL_AA', 'Magic Cell AA Battery', '', 0, 1, 10, 1, 10, 448.0000000000000000, 4480.00, 4480.00, 18.00, 806.40, 5286.40, '2026-02-07 06:43:40.989136+00', 'CARTON'),
	('7b822cd6-b612-4f6a-9dce-662906678019', 'f14a169c-9c7e-43cb-8e5c-c94475aeaa05', 'c1773989-664c-4c01-80d0-316acb239c33', 'MAGIC_CELL_AA', 'Magic Cell AA Battery', '', 0, 1, 10, 1, 10, 4.4800000000000000, 44.80, 44.80, 18.00, 8.06, 52.86, '2026-02-07 06:43:40.989136+00', 'SHEET'),
	('803543cf-e374-4053-81bd-8450ebb19550', '9b99b634-70b7-456c-843d-b1c2eb4fedb3', '9fd4651c-ebe3-4543-a097-0202fb2409e3', 'CONF-COCONUT-CANDY', 'Coconut Candy', '', 0, 1, 16, 1, 16, 109.5800000000000000, 1753.28, 1753.28, 5.00, 87.66, 1840.94, '2026-02-07 06:56:01.370467+00', 'CARTON'),
	('3a3b4914-9304-45d6-9719-dfd9f5e18321', '9b99b634-70b7-456c-843d-b1c2eb4fedb3', '544af20b-d4ad-47e6-95eb-361e8e3ac19c', 'CONF-COCONUT-CANDY', 'Coconut Candy', '', 0, 1, 220, 1, 220, 0.49809090909090909091, 109.58, 109.58, 5.00, 5.48, 115.06, '2026-02-07 06:56:01.370467+00', 'JAR'),
	('b005ecb0-3e43-4205-b7ff-b08ad233ecce', '1b458237-557d-48b5-9459-0357a9677c4a', 'a79fd2bb-2931-4363-b21d-6d3628a9bf64', 'MAGIC_CELL_AA', 'Magic Cell AA Battery', '', 0, 1, 10, 1, 10, 448.0000000000000000, 4480.00, 4480.00, 18.00, 806.40, 5286.40, '2026-02-07 07:08:40.099941+00', 'CARTON'),
	('948c55be-9b65-4604-8647-c738323d69a1', '1b458237-557d-48b5-9459-0357a9677c4a', 'cd5fa707-1bfe-496f-95ed-927738f1ff68', 'MAGIC_CELL_AA', 'Magic Cell AA Battery', '', 0, 1, 10, 1, 10, 4.4800000000000000, 44.80, 44.80, 18.00, 8.06, 52.86, '2026-02-07 07:08:40.099941+00', 'SHEET'),
	('930bf922-02d6-4b9a-b0e9-6652964968c1', '1b458237-557d-48b5-9459-0357a9677c4a', '66421f71-c6b9-4f88-bb26-4029d43c153f', 'MAGIC_CELL_AA', 'Magic Cell AA Battery', '', 0, 1, 10, 1, 10, 44.8000000000000000, 448.00, 448.00, 18.00, 80.64, 528.64, '2026-02-07 07:08:40.099941+00', 'BOX');


--
-- Data for Name: profiles; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO "public"."profiles" ("id", "full_name", "role", "status", "created_at", "updated_at", "must_set_password", "customer_id") VALUES
	('507ffe10-d495-44de-95d4-6a85d426e955', '', 'superadmin', 'active', '2025-12-12 11:56:01.010643+00', '2025-12-25 12:03:40.605533+00', false, NULL),
	('35655918-793c-464e-a7c7-dbce5e31b586', '', 'operations_admin', 'active', '2025-12-16 08:03:23.531759+00', '2025-12-25 12:14:57.247343+00', false, NULL),
	('e6327c2d-46b0-43d9-af90-55ec999837e9', '', 'finance_admin', 'active', '2025-12-23 11:45:09.835944+00', '2025-12-25 12:14:57.247343+00', false, NULL),
	('fd13ec5f-f3be-4660-a946-fa62be29088e', '', 'mis_admin', 'active', '2025-12-17 09:49:31.727436+00', '2025-12-25 12:14:57.247343+00', false, NULL),
	('655cefcb-e9a6-4cb0-b54e-35dae12ca0ec', '', 'readonly_admin', 'active', '2025-12-16 12:04:45.234336+00', '2026-01-20 05:32:40.563439+00', false, NULL),
	('242ade62-9982-47a8-9d1f-51ec1a9637a6', '', 'mis_admin', 'active', '2026-01-20 06:24:17.228861+00', '2026-01-20 06:25:05.688293+00', false, NULL),
	('ab88358a-388b-4c91-8ec6-c925db4600ff', 'joshna Reddy', 'customer', 'active', '2026-02-10 07:23:45.260653+00', '2026-02-10 07:23:46.138456+00', false, '6557fdb6-a6c5-4e8a-b172-5a4500059657');


--
-- Data for Name: order_dispatches; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO "public"."order_dispatches" ("id", "order_id", "product_id", "quantity", "dispatched_by", "created_at", "inventory_item_id", "is_reversed", "reversed_at", "reversed_reason", "reversed_by") VALUES
	('0bdbaa68-d503-4356-bd2a-f8b0ea10ce54', 'ec630255-078b-4244-b9b1-b13b83a15f6a', NULL, 1, NULL, '2026-02-09 05:30:08.598134+00', '8fb05d4b-2390-4032-a771-66205d593ca2', true, '2026-02-09 06:22:37.668043+00', 'fds', '507ffe10-d495-44de-95d4-6a85d426e955'),
	('7a6ab33b-8a71-44cb-a90b-fa3f8c7102e2', 'ec630255-078b-4244-b9b1-b13b83a15f6a', NULL, 3520, NULL, '2026-02-09 06:23:26.591589+00', '8fb05d4b-2390-4032-a771-66205d593ca2', false, NULL, NULL, NULL),
	('cca574a6-97ec-4e79-a811-3b5fd72af462', '38100ac5-34c9-4f9e-b12e-fa718f5bb480', NULL, 1800, NULL, '2026-02-09 06:26:58.800119+00', '4f807e8c-dd2c-4703-bbc0-985d9c561d49', false, NULL, NULL, NULL);


--
-- Data for Name: order_payments; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO "public"."order_payments" ("id", "order_id", "amount", "payment_mode", "reference_note", "created_by", "created_at", "receipt_no", "status", "balance_after_receipt", "remarks", "payment_date", "voided_at", "voided_by", "void_reason") VALUES
	('9c72f678-837a-40d8-9ecd-9a06a6762225', '6a573543-8c23-4f85-a858-c500d1c5aba8', 10000.00, 'bank_transfer', 'hello', '507ffe10-d495-44de-95d4-6a85d426e955', '2026-02-05 10:37:45.395034+00', 'RCPT-0001', 'POSTED', NULL, NULL, '2026-02-06', NULL, NULL, NULL),
	('7ba78016-c5d2-455f-8157-440e6f0b1b40', 'ec630255-078b-4244-b9b1-b13b83a15f6a', 840.94, 'cash', 'Done', '507ffe10-d495-44de-95d4-6a85d426e955', '2026-02-09 05:29:25.957838+00', 'RCPT-0002', 'POSTED', NULL, NULL, '2026-02-09', NULL, NULL, NULL),
	('740d0d04-1e81-4fb5-bba5-2733cfffbf21', '38100ac5-34c9-4f9e-b12e-fa718f5bb480', 20000.00, 'upi', NULL, '507ffe10-d495-44de-95d4-6a85d426e955', '2026-02-09 06:26:51.833429+00', 'RCPT-0003', 'POSTED', NULL, NULL, '2026-02-09', NULL, NULL, NULL);


--
-- Data for Name: srs; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- Data for Name: org_memberships; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- Data for Name: payment_allocations; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- Data for Name: payments; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- Data for Name: product_categories; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO "public"."product_categories" ("id", "name", "is_active", "created_at") VALUES
	('c5870c4e-a39d-4f45-b4b4-10c7afca337a', 'Confectionery', true, '2025-12-26 09:49:04.905833+00'),
	('c069c616-2526-4e55-ad24-2faa92f8b494', 'Hair Dye', true, '2025-12-26 09:49:04.905833+00'),
	('862b9d71-3b0a-4512-95a6-003848c41284', 'Batteries', true, '2025-12-26 10:32:15.59645+00'),
	('77746d4d-d099-4ce3-9d35-567d8a7de34c', 'Toothbrushes (Banat)', true, '2025-12-26 10:32:15.59645+00'),
	('5124a51f-2c80-4d47-a5d9-329bd437a06e', 'Paper Sheets (Vinsa)', true, '2025-12-26 10:32:15.59645+00');


--
-- Data for Name: uoms; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO "public"."uoms" ("id", "code", "name", "created_at") VALUES
	('63e625f8-3029-4181-b1db-7e2ba9e5cf8f', 'PCS', 'Pieces', '2025-12-26 09:49:04.905833+00'),
	('41fd7812-9729-4a40-803b-61d53593d5c6', 'JAR', 'Jar', '2025-12-26 09:49:04.905833+00'),
	('513b5067-8da9-45ef-85fa-b9aa5653ae0f', 'CARTON', 'Carton', '2025-12-26 09:49:04.905833+00'),
	('0cdfcea9-1c35-446f-9487-621317d6f0c7', 'BOX', 'Box', '2025-12-26 09:49:04.905833+00'),
	('844630ab-7125-4b0f-b5f1-1d7c1826fe67', 'SHEET', 'Sheet', '2025-12-26 09:49:04.905833+00'),
	('7e831a14-955b-47dc-9055-3f263b57e41d', 'CASE', 'Case', '2025-12-26 09:49:04.905833+00');


--
-- Data for Name: products; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO "public"."products" ("id", "category_id", "sku", "product_name", "mrp", "gst_percent", "base_uom_id", "is_active", "created_at", "updated_at", "hsn_sac") VALUES
	('c31aa63f-1318-41ea-b3b7-b6322328fceb', '862b9d71-3b0a-4512-95a6-003848c41284', 'MAGIC_CELL_AA', 'Magic Cell AA Battery', 12, 18, '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', true, '2025-12-26 11:21:06.78237+00', '2026-02-03 06:39:19.576602+00', '85061000'),
	('ebe67a37-4163-4230-8693-30522adc8f7d', 'c069c616-2526-4e55-ad24-2faa92f8b494', 'HAIR_DYE_25ML', 'Hair Dye (25ml)', 30, 18, '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', true, '2025-12-26 11:21:06.78237+00', '2026-02-03 06:39:19.576602+00', '33059040'),
	('12489aca-1a63-4703-8131-2ef8c8a8f19a', '77746d4d-d099-4ce3-9d35-567d8a7de34c', 'BANAT_515986', 'BANAT 515986 (SWEEPY JR)', 120, 5, '7e831a14-955b-47dc-9055-3f263b57e41d', true, '2025-12-26 11:21:06.78237+00', '2026-02-06 10:41:48.468175+00', '96032100'),
	('f07768b9-194d-485c-92ee-d41e4437488f', 'c5870c4e-a39d-4f45-b4b4-10c7afca337a', 'CONF-JELLY-JAR-300', 'Jelly Jar 300/-', 300, 5, '41fd7812-9729-4a40-803b-61d53593d5c6', true, '2025-12-27 10:16:01.517731+00', '2026-02-03 06:26:53.795466+00', '17049010'),
	('9d988a1b-165e-4752-9ee4-9b8165ec9c6d', 'c5870c4e-a39d-4f45-b4b4-10c7afca337a', 'CONF-LOLLIPOP-MRP-2', 'Lollipop (MRP 2/-)', 2, 5, '41fd7812-9729-4a40-803b-61d53593d5c6', true, '2025-12-27 10:16:01.517731+00', '2026-02-03 06:26:53.795466+00', '17049090'),
	('a58edab7-b51c-41ee-8b89-ab15b9d92d7b', 'c5870c4e-a39d-4f45-b4b4-10c7afca337a', 'CONF-LOLLIPOP-5', 'Lollipop ₹5', NULL, 5, '41fd7812-9729-4a40-803b-61d53593d5c6', true, '2025-12-29 07:55:15.401883+00', '2026-02-03 06:26:53.795466+00', '17049090'),
	('4b8b9dcc-066d-4e3e-8f7d-3d01d008c500', 'c5870c4e-a39d-4f45-b4b4-10c7afca337a', 'CONF-CHOCO-ECLAIRS', 'Choco Eclairs', NULL, 5, '41fd7812-9729-4a40-803b-61d53593d5c6', true, '2025-12-27 10:16:01.517731+00', '2026-02-03 06:26:53.795466+00', '18069020'),
	('f8ff0e9b-a5f2-4b87-8a58-0ed87838018b', 'c5870c4e-a39d-4f45-b4b4-10c7afca337a', 'CONF-MILK-ECLAIRS', 'Milk Eclairs', NULL, 5, '41fd7812-9729-4a40-803b-61d53593d5c6', true, '2025-12-29 07:55:15.401883+00', '2026-02-03 06:26:53.795466+00', '18069020'),
	('54d5a20b-fe0b-4560-93cd-47b72affb71e', 'c5870c4e-a39d-4f45-b4b4-10c7afca337a', 'CONF-COCO-BITE', 'Coco Bite', NULL, 5, '41fd7812-9729-4a40-803b-61d53593d5c6', true, '2025-12-29 07:55:15.401883+00', '2026-02-03 06:26:53.795466+00', '18069020'),
	('17daa5c0-9f5a-4a67-9e71-3c21f0e8f18a', 'c5870c4e-a39d-4f45-b4b4-10c7afca337a', 'CONF-COFFEE-TIME', 'Coffee Time', NULL, 5, '41fd7812-9729-4a40-803b-61d53593d5c6', true, '2025-12-29 07:55:15.401883+00', '2026-02-03 06:26:53.795466+00', '17049030'),
	('8b6e4f30-55dd-45e1-bb23-d219be42cb3b', 'c5870c4e-a39d-4f45-b4b4-10c7afca337a', 'CONF-COCONUT-CANDY', 'Coconut Candy', NULL, 5, '41fd7812-9729-4a40-803b-61d53593d5c6', true, '2025-12-29 07:55:15.401883+00', '2026-02-03 06:26:53.795466+00', '17049020'),
	('12944b53-a0ec-4b23-8f85-26987652bec7', 'c5870c4e-a39d-4f45-b4b4-10c7afca337a', 'CONF-COFFEE-CANDY', 'Coffee Candy', NULL, 5, '41fd7812-9729-4a40-803b-61d53593d5c6', true, '2025-12-29 07:55:15.401883+00', '2026-02-03 06:26:53.795466+00', '17049020'),
	('1132a748-8e6a-4cbe-bd2e-b631b08c5299', 'c5870c4e-a39d-4f45-b4b4-10c7afca337a', 'CONF-IMLI-GOLI', 'Imli Goli', NULL, 5, '41fd7812-9729-4a40-803b-61d53593d5c6', true, '2025-12-29 07:55:15.401883+00', '2026-02-03 06:26:53.795466+00', '17049020'),
	('6dfd3869-3f42-420d-a8b5-14db9d79ebbc', 'c5870c4e-a39d-4f45-b4b4-10c7afca337a', 'CONF-MANGO-CANDY', 'Mango Candy', NULL, 5, '41fd7812-9729-4a40-803b-61d53593d5c6', true, '2025-12-29 07:55:15.401883+00', '2026-02-03 06:26:53.795466+00', '17049020'),
	('4ebef7d7-1ada-4fc0-b91f-57c998e6b986', 'c5870c4e-a39d-4f45-b4b4-10c7afca337a', 'CONF-HEARTIES', 'Hearties', NULL, 5, '41fd7812-9729-4a40-803b-61d53593d5c6', true, '2025-12-29 07:55:15.401883+00', '2026-02-03 06:26:53.795466+00', '17049020'),
	('1e5409d1-7b90-402f-a378-5defb5e69f0f', 'c5870c4e-a39d-4f45-b4b4-10c7afca337a', 'CONF-JUICY-STRAWBERRY', 'Juicy Strawberry', NULL, 5, '41fd7812-9729-4a40-803b-61d53593d5c6', true, '2025-12-29 07:55:15.401883+00', '2026-02-03 06:26:53.795466+00', '17049020'),
	('a05fc306-e699-42c8-835e-244fa203e018', '77746d4d-d099-4ce3-9d35-567d8a7de34c', 'BANAT_512152', 'BANAT 512152 (BANAT RELAXION)', 150, 5, '7e831a14-955b-47dc-9055-3f263b57e41d', true, '2026-01-07 07:31:51.96446+00', '2026-02-06 10:41:48.468175+00', '96032100'),
	('f14c8f39-9715-4327-82f9-81144f381873', '77746d4d-d099-4ce3-9d35-567d8a7de34c', 'BANAT_516198', 'BANAT 516198 (BAMBOO SALT)', 150, 5, '7e831a14-955b-47dc-9055-3f263b57e41d', true, '2026-01-07 07:31:51.96446+00', '2026-02-06 10:41:48.468175+00', '96032100'),
	('eda28db7-3427-4b7f-a6ea-6504213671bd', '77746d4d-d099-4ce3-9d35-567d8a7de34c', 'BANAT_514332', 'BANAT 514332 (CHARCOAL)', 150, 5, '7e831a14-955b-47dc-9055-3f263b57e41d', true, '2026-01-07 07:31:51.96446+00', '2026-02-06 10:41:48.468175+00', '96032100'),
	('02c5d509-4f84-4d50-921c-11e6422c76b1', '77746d4d-d099-4ce3-9d35-567d8a7de34c', 'BANAT_515696', 'BANAT 515696 (MISWAK)', 150, 5, '7e831a14-955b-47dc-9055-3f263b57e41d', true, '2026-01-07 07:31:51.96446+00', '2026-02-06 10:41:48.468175+00', '96032100'),
	('cb302bdf-64c7-4716-8398-b7bcba532535', '77746d4d-d099-4ce3-9d35-567d8a7de34c', 'BANAT_516266', 'BANAT 516266 (SENSIPLUS PURE SOFT)', 150, 5, '7e831a14-955b-47dc-9055-3f263b57e41d', true, '2026-01-07 07:31:51.96446+00', '2026-02-06 10:41:48.468175+00', '96032100'),
	('3b5e83e3-ada0-4019-a041-af6cb12b9dcd', '77746d4d-d099-4ce3-9d35-567d8a7de34c', 'BANAT_513190', 'BANAT 513190 (UFO KIDS)', 150, 5, '7e831a14-955b-47dc-9055-3f263b57e41d', true, '2026-01-07 07:31:51.96446+00', '2026-02-06 10:41:48.468175+00', '96032100'),
	('cae19350-6971-44bc-b718-8a890155160c', '77746d4d-d099-4ce3-9d35-567d8a7de34c', 'BANAT_511117', 'BANAT 511117 (DINO KIDS)', 150, 5, '7e831a14-955b-47dc-9055-3f263b57e41d', true, '2026-01-07 07:31:51.96446+00', '2026-02-06 10:41:48.468175+00', '96032100'),
	('2a924222-16ab-477c-b504-53b1df64af86', '77746d4d-d099-4ce3-9d35-567d8a7de34c', 'BANAT_511412', 'BANAT 511412 (TRIACTION TOOFRESH)', 160, 5, '7e831a14-955b-47dc-9055-3f263b57e41d', true, '2026-01-07 07:31:51.96446+00', '2026-02-06 10:41:48.468175+00', '96032100'),
	('a22ded09-947e-42d9-a2aa-dd1b5dba399b', 'c5870c4e-a39d-4f45-b4b4-10c7afca337a', 'CONF-JELLY-100', 'Jelly ₹100', NULL, 5, '41fd7812-9729-4a40-803b-61d53593d5c6', true, '2025-12-29 07:55:15.401883+00', '2026-02-03 06:26:53.795466+00', '17049010'),
	('a64da10d-c7f2-4c56-8d5c-c7ac93874af3', 'c5870c4e-a39d-4f45-b4b4-10c7afca337a', 'CONF-LOLLIPOP-PILLOW-POUCH', 'Lollipop Pillow Pouch', NULL, 5, '41fd7812-9729-4a40-803b-61d53593d5c6', true, '2025-12-29 07:55:15.401883+00', '2026-02-03 06:26:53.795466+00', '17049090'),
	('87cbfcfa-e4ad-4835-bc6d-26e4b3ac0d50', 'c5870c4e-a39d-4f45-b4b4-10c7afca337a', 'CONF-FRUIT-LOLLIPOP', 'Fruit Lollipop', NULL, 5, '41fd7812-9729-4a40-803b-61d53593d5c6', true, '2025-12-29 07:55:15.401883+00', '2026-02-03 06:26:53.795466+00', '17049090'),
	('6704d963-ee43-4223-be0d-319dfdd3e7f1', 'c5870c4e-a39d-4f45-b4b4-10c7afca337a', 'CONF-JELLY-LOLLIPOP', 'Jelly Lollipop', NULL, 5, '41fd7812-9729-4a40-803b-61d53593d5c6', true, '2025-12-29 07:55:15.401883+00', '2026-02-03 06:26:53.795466+00', '17049090'),
	('25c82ebd-9edd-471b-8769-308663143aae', '77746d4d-d099-4ce3-9d35-567d8a7de34c', 'BANAT_511185', 'BANAT 511185 (TRIACTION TOOBRIGHT)', 160, 5, '7e831a14-955b-47dc-9055-3f263b57e41d', true, '2026-01-07 07:31:51.96446+00', '2026-02-06 10:41:48.468175+00', '96032100'),
	('1a033fcf-d0a8-48c4-997d-f163de07ce8c', '77746d4d-d099-4ce3-9d35-567d8a7de34c', 'BANAT_522343', 'BANAT 522343 (TRIACTION WHITENESS)', 180, 5, '7e831a14-955b-47dc-9055-3f263b57e41d', true, '2026-01-07 07:31:51.96446+00', '2026-02-06 10:41:48.468175+00', '96032100'),
	('fb91a849-c7b1-4d47-9c51-b51e7b6f982f', '77746d4d-d099-4ce3-9d35-567d8a7de34c', 'BANAT_525689', 'BANAT 525689 (JR. HOUR GLASS)', 200, 5, '7e831a14-955b-47dc-9055-3f263b57e41d', true, '2026-01-07 07:31:51.96446+00', '2026-02-06 10:41:48.468175+00', '96032100'),
	('136cbae5-835c-4207-8dbb-f1d90eca3ce2', 'c5870c4e-a39d-4f45-b4b4-10c7afca337a', 'CONF-RAINBOW-LOLLIPOP-10', 'Rainbow Lollipop ₹10', NULL, 5, '41fd7812-9729-4a40-803b-61d53593d5c6', true, '2025-12-29 07:55:15.401883+00', '2026-02-03 06:26:53.795466+00', '17049090'),
	('7097e26c-64ba-44fb-a702-237d1d6bca0e', 'c5870c4e-a39d-4f45-b4b4-10c7afca337a', 'CONF-MINT-BALL-CANDY', 'Mint Ball Candy', NULL, 5, '41fd7812-9729-4a40-803b-61d53593d5c6', true, '2025-12-29 07:55:15.401883+00', '2026-02-03 06:26:53.795466+00', '17049030'),
	('0bc8e766-f61a-44c2-85b3-18c335ba1c3d', 'c5870c4e-a39d-4f45-b4b4-10c7afca337a', 'CONF-MIX-FRUIT-BALL-CANDY', 'Mix Fruit Ball Candy', NULL, 5, '41fd7812-9729-4a40-803b-61d53593d5c6', true, '2025-12-29 07:55:15.401883+00', '2026-02-03 06:26:53.795466+00', '17049030'),
	('a5547993-93ed-4e3e-93bd-d741ed98d8f3', '5124a51f-2c80-4d47-a5d9-329bd437a06e', 'VINSA_401', 'VINSA 401 (1+1) - Carton (48x12=576 sets)', NULL, 5, '513b5067-8da9-45ef-85fa-b9aa5653ae0f', true, '2026-01-14 10:19:45.510204+00', '2026-02-03 06:18:29.307907+00', '17049090'),
	('ee9051eb-6fa5-41b4-bf8e-21adbba14a23', '5124a51f-2c80-4d47-a5d9-329bd437a06e', 'VINSA_104', 'VINSA 104 (1+1) - Carton (48x12=576 sets)', NULL, 5, '513b5067-8da9-45ef-85fa-b9aa5653ae0f', true, '2026-01-14 10:19:45.510204+00', '2026-02-03 06:18:29.307907+00', '17049090'),
	('7b1ef263-5d23-49cd-bee2-b1bcbd749520', 'c5870c4e-a39d-4f45-b4b4-10c7afca337a', 'CONF-ENRICH-VANILLA-JAR', 'Enrich Vanilla Jar', NULL, 5, '41fd7812-9729-4a40-803b-61d53593d5c6', true, '2025-12-29 07:55:15.401883+00', '2026-02-03 06:26:53.795466+00', '17049020'),
	('174bf9e7-b99f-4c69-b3d0-b57dbe9817de', 'c5870c4e-a39d-4f45-b4b4-10c7afca337a', 'CONF-ENRICH-STRAWBERRY-JAR', 'Enrich Strawberry Jar', NULL, 5, '41fd7812-9729-4a40-803b-61d53593d5c6', true, '2025-12-29 07:55:15.401883+00', '2026-02-03 06:26:53.795466+00', '17049020'),
	('d4552a21-983a-48b4-acb4-6322e652b721', 'c5870c4e-a39d-4f45-b4b4-10c7afca337a', 'CONF-ENRICH-KUNAFA-JAR', 'Enrich Kunafa Jar', NULL, 5, '41fd7812-9729-4a40-803b-61d53593d5c6', true, '2025-12-29 07:55:15.401883+00', '2026-02-03 06:26:53.795466+00', '17049020'),
	('4603d122-804b-4eae-916b-2846ea09ecb1', 'c5870c4e-a39d-4f45-b4b4-10c7afca337a', 'CONF-ENRICH-ORANGE-JAR', 'Enrich Orange Jar', NULL, 5, '41fd7812-9729-4a40-803b-61d53593d5c6', true, '2025-12-29 07:55:15.401883+00', '2026-02-03 06:26:53.795466+00', '17049020'),
	('3f47e9f2-4c92-4ae9-a365-e4b2cba6b291', 'c5870c4e-a39d-4f45-b4b4-10c7afca337a', 'CONF-ENRICH-VANILLA-POUCH', 'Enrich Vanilla Pouch', NULL, 5, '41fd7812-9729-4a40-803b-61d53593d5c6', true, '2025-12-29 07:55:15.401883+00', '2026-02-03 06:26:53.795466+00', '17049020'),
	('a6327399-dd9c-485a-b9b7-651644bb1d60', 'c5870c4e-a39d-4f45-b4b4-10c7afca337a', 'CONF-ENRICH-STRAWBERRY-POUCH', 'Enrich Strawberry Pouch', NULL, 5, '41fd7812-9729-4a40-803b-61d53593d5c6', true, '2025-12-29 07:55:15.401883+00', '2026-02-03 06:26:53.795466+00', '17049020'),
	('d15e29d5-5f71-4303-9ca7-f897bce25004', '77746d4d-d099-4ce3-9d35-567d8a7de34c', 'BANAT_516181', 'BANAT 516181 (PRO 12540 ULTRASOFT)', 200, 5, '7e831a14-955b-47dc-9055-3f263b57e41d', true, '2026-01-07 07:31:51.96446+00', '2026-02-06 10:41:48.468175+00', '96032100'),
	('8af0c1c9-14e6-4151-a6b5-33a7596d447c', '77746d4d-d099-4ce3-9d35-567d8a7de34c', 'BANAT_515825', 'BANAT 515825 (ULTRA WHITE BOXED)', 250, 5, '7e831a14-955b-47dc-9055-3f263b57e41d', true, '2026-01-07 07:31:51.96446+00', '2026-02-06 10:41:48.468175+00', '96032100'),
	('e4bce538-dd19-4a8c-aff0-922f891c7fea', '5124a51f-2c80-4d47-a5d9-329bd437a06e', 'VINSA_105', 'VINSA 105 (3+2) - Carton (24x12=288 sets)', NULL, 5, '513b5067-8da9-45ef-85fa-b9aa5653ae0f', true, '2026-01-14 10:19:45.510204+00', '2026-02-07 08:06:03.006613+00', '17049090'),
	('9b368e22-17b9-4901-a5bb-e8d24c1cd417', '5124a51f-2c80-4d47-a5d9-329bd437a06e', 'PAC01', 'VINSA PAC01 (25/-) - Carton (60 sheets x 12 packs)', NULL, 5, '513b5067-8da9-45ef-85fa-b9aa5653ae0f', true, '2026-01-19 06:09:25.066838+00', '2026-02-03 06:18:29.307907+00', '17049090'),
	('0cfa526f-326f-40f3-83d8-b455748fb653', '5124a51f-2c80-4d47-a5d9-329bd437a06e', 'PAE01', 'VINSA PAE01 (25/-) - Carton (60 sheets x 12 packs)', NULL, 5, '513b5067-8da9-45ef-85fa-b9aa5653ae0f', true, '2026-01-19 06:09:25.066838+00', '2026-02-03 06:18:29.307907+00', '17049090'),
	('b4ee1464-a318-4b60-bb8b-006ed705f0c1', '5124a51f-2c80-4d47-a5d9-329bd437a06e', 'PAE04', 'VINSA PAE04 (25/-) - Carton (60 sheets x 12 packs)', NULL, 5, '513b5067-8da9-45ef-85fa-b9aa5653ae0f', true, '2026-01-19 06:09:25.066838+00', '2026-02-03 06:18:29.307907+00', '17049090'),
	('98720167-bb8b-4907-b855-2f8cfb1187bc', '77746d4d-d099-4ce3-9d35-567d8a7de34c', 'BANAT_515665', 'BANAT 515665 (PRO 6240 2 PACK)', 250, 5, '7e831a14-955b-47dc-9055-3f263b57e41d', true, '2026-01-07 07:31:51.96446+00', '2026-02-06 10:41:48.468175+00', '96032100'),
	('f5d3980b-3326-48b8-8fb4-27f5addf6748', '5124a51f-2c80-4d47-a5d9-329bd437a06e', 'VINSA_808', 'VINSA 808 (2+2) - Carton (24x12=288 sets)', NULL, 5, '513b5067-8da9-45ef-85fa-b9aa5653ae0f', true, '2026-01-14 10:19:45.510204+00', '2026-02-07 08:06:03.006613+00', '17049090');


--
-- Data for Name: price_list_items; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO "public"."price_list_items" ("id", "price_list_id", "product_id", "price_uom_id", "base_price", "gst_amount", "created_at") VALUES
	('e08dc431-e01e-4f2e-8480-3cad2bc1618d', '85dd350e-2cc9-49cf-9e5b-e8ee124c6fa0', '1e5409d1-7b90-402f-a378-5defb5e69f0f', '41fd7812-9729-4a40-803b-61d53593d5c6', 1883.36, NULL, '2025-12-31 07:55:08.669105+00'),
	('c1556cbc-4ecc-4919-81f3-d162c37750cf', 'ada56e0b-2d1b-4be6-b8b1-175f2a8ece36', '4b8b9dcc-066d-4e3e-8f7d-3d01d008c500', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2025-12-27 10:37:45.148461+00'),
	('4225e7c1-51cd-4f3d-9f03-3bfd8ff8def1', 'ada56e0b-2d1b-4be6-b8b1-175f2a8ece36', 'f8ff0e9b-a5f2-4b87-8a58-0ed87838018b', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2025-12-29 08:02:08.95667+00'),
	('ef5a2cdd-c492-40be-90dd-eb19de11ae09', 'ada56e0b-2d1b-4be6-b8b1-175f2a8ece36', '8b6e4f30-55dd-45e1-bb23-d219be42cb3b', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2025-12-29 08:02:08.95667+00'),
	('8319c1b4-4d29-445f-a73a-37dc9d45a648', 'ada56e0b-2d1b-4be6-b8b1-175f2a8ece36', '12944b53-a0ec-4b23-8f85-26987652bec7', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2025-12-29 08:02:08.95667+00'),
	('3c79c65a-a4f5-42f3-9cdf-d95bdcd100fc', 'ada56e0b-2d1b-4be6-b8b1-175f2a8ece36', '1132a748-8e6a-4cbe-bd2e-b631b08c5299', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2025-12-29 08:02:08.95667+00'),
	('6ba921dd-dd0c-4535-8184-752f5952357f', 'ada56e0b-2d1b-4be6-b8b1-175f2a8ece36', '6dfd3869-3f42-420d-a8b5-14db9d79ebbc', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2025-12-29 08:02:08.95667+00'),
	('1a9a6c5f-b634-447a-a31f-127fa57b3b68', 'ada56e0b-2d1b-4be6-b8b1-175f2a8ece36', '4ebef7d7-1ada-4fc0-b91f-57c998e6b986', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2025-12-29 08:02:08.95667+00'),
	('2cae9ddd-679f-4543-98f8-bf034515f308', 'ada56e0b-2d1b-4be6-b8b1-175f2a8ece36', '54d5a20b-fe0b-4560-93cd-47b72affb71e', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2025-12-29 08:02:08.95667+00'),
	('fa2c87a4-bd80-43e8-9d34-c96c1a355885', 'ada56e0b-2d1b-4be6-b8b1-175f2a8ece36', '17daa5c0-9f5a-4a67-9e71-3c21f0e8f18a', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2025-12-29 08:02:08.95667+00'),
	('cf588170-0190-492d-98e5-952ac78d9e8f', 'ada56e0b-2d1b-4be6-b8b1-175f2a8ece36', '1e5409d1-7b90-402f-a378-5defb5e69f0f', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2025-12-29 08:02:08.95667+00'),
	('614a5d05-85a4-417c-87dc-9a3463d686d7', 'ada56e0b-2d1b-4be6-b8b1-175f2a8ece36', 'a58edab7-b51c-41ee-8b89-ab15b9d92d7b', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2025-12-29 08:02:08.95667+00'),
	('ab9676b5-fdac-4989-92fa-fb01ef0816a5', 'ada56e0b-2d1b-4be6-b8b1-175f2a8ece36', 'a64da10d-c7f2-4c56-8d5c-c7ac93874af3', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2025-12-29 08:02:08.95667+00'),
	('320590ac-6a1b-4b39-95af-d7c93e162738', 'ada56e0b-2d1b-4be6-b8b1-175f2a8ece36', '136cbae5-835c-4207-8dbb-f1d90eca3ce2', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2025-12-29 08:02:08.95667+00'),
	('a7195cbd-ecb4-4daf-a8b8-f619e216c4f1', 'ada56e0b-2d1b-4be6-b8b1-175f2a8ece36', '87cbfcfa-e4ad-4835-bc6d-26e4b3ac0d50', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2025-12-29 08:02:08.95667+00'),
	('ac030adf-0f33-438a-b7c2-ef1b26bbb6cd', 'ada56e0b-2d1b-4be6-b8b1-175f2a8ece36', 'a22ded09-947e-42d9-a2aa-dd1b5dba399b', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2025-12-29 08:02:08.95667+00'),
	('b2bc61f3-2637-4238-b804-18d0809e9405', 'ada56e0b-2d1b-4be6-b8b1-175f2a8ece36', '7097e26c-64ba-44fb-a702-237d1d6bca0e', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2025-12-29 08:02:08.95667+00'),
	('aa4f51b4-fa94-438e-a462-89c95fcb43f5', 'ada56e0b-2d1b-4be6-b8b1-175f2a8ece36', '0bc8e766-f61a-44c2-85b3-18c335ba1c3d', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2025-12-29 08:02:08.95667+00'),
	('90f56342-ac50-45e7-987a-6969cc77a106', 'ada56e0b-2d1b-4be6-b8b1-175f2a8ece36', '6704d963-ee43-4223-be0d-319dfdd3e7f1', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2025-12-29 08:02:08.95667+00'),
	('f0fb9d72-bc21-4f25-9b98-b1e21fb3c696', 'ada56e0b-2d1b-4be6-b8b1-175f2a8ece36', '7b1ef263-5d23-49cd-bee2-b1bcbd749520', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2025-12-29 08:02:08.95667+00'),
	('969ebfe0-6660-4e3f-a930-5b6203257595', 'ada56e0b-2d1b-4be6-b8b1-175f2a8ece36', '174bf9e7-b99f-4c69-b3d0-b57dbe9817de', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2025-12-29 08:02:08.95667+00'),
	('f4578cc2-157c-4267-965e-b1b1082612b1', 'ada56e0b-2d1b-4be6-b8b1-175f2a8ece36', 'd4552a21-983a-48b4-acb4-6322e652b721', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2025-12-29 08:02:08.95667+00'),
	('f161c6cb-c0b5-4fa1-a06f-79942c813307', 'ada56e0b-2d1b-4be6-b8b1-175f2a8ece36', '4603d122-804b-4eae-916b-2846ea09ecb1', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2025-12-29 08:02:08.95667+00'),
	('a3b267eb-9740-42ac-bbfb-80a2da61078c', 'ada56e0b-2d1b-4be6-b8b1-175f2a8ece36', '3f47e9f2-4c92-4ae9-a365-e4b2cba6b291', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2025-12-29 08:02:08.95667+00'),
	('b157a614-c48f-4467-a177-adb1f7a4a9a3', 'ada56e0b-2d1b-4be6-b8b1-175f2a8ece36', 'a6327399-dd9c-485a-b9b7-651644bb1d60', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2025-12-29 08:02:08.95667+00'),
	('9fbd7f16-9e85-4b99-8049-5ba32396bcc9', 'da75a3ca-9bf2-40d6-abd9-6e93656e3a07', '4b8b9dcc-066d-4e3e-8f7d-3d01d008c500', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2025-12-31 06:27:56.728659+00'),
	('6e6e8609-2c9b-4d8a-9c2e-8fd0299e67b5', 'da75a3ca-9bf2-40d6-abd9-6e93656e3a07', 'f8ff0e9b-a5f2-4b87-8a58-0ed87838018b', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2025-12-31 06:27:56.728659+00'),
	('f398824d-f5ed-4747-93e4-80db6fbdbe64', 'da75a3ca-9bf2-40d6-abd9-6e93656e3a07', '8b6e4f30-55dd-45e1-bb23-d219be42cb3b', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2025-12-31 06:27:56.728659+00'),
	('09230193-0f37-40ef-a29d-2ec5328c6261', 'da75a3ca-9bf2-40d6-abd9-6e93656e3a07', '12944b53-a0ec-4b23-8f85-26987652bec7', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2025-12-31 06:27:56.728659+00'),
	('b8940047-373a-4f6b-ab8d-4ff2c60c8449', 'da75a3ca-9bf2-40d6-abd9-6e93656e3a07', '1132a748-8e6a-4cbe-bd2e-b631b08c5299', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2025-12-31 06:27:56.728659+00'),
	('191f65bb-7732-4e98-8d07-c0c38c8d9d6f', 'da75a3ca-9bf2-40d6-abd9-6e93656e3a07', '6dfd3869-3f42-420d-a8b5-14db9d79ebbc', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2025-12-31 06:27:56.728659+00'),
	('868d586e-513a-4e7f-88d4-5ba288230515', 'da75a3ca-9bf2-40d6-abd9-6e93656e3a07', '4ebef7d7-1ada-4fc0-b91f-57c998e6b986', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2025-12-31 06:27:56.728659+00'),
	('7284ceb3-62be-4dac-9910-6981358d7e36', 'da75a3ca-9bf2-40d6-abd9-6e93656e3a07', '54d5a20b-fe0b-4560-93cd-47b72affb71e', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2025-12-31 06:27:56.728659+00'),
	('e05e4df4-056f-485f-a633-be06124de8d8', 'da75a3ca-9bf2-40d6-abd9-6e93656e3a07', '17daa5c0-9f5a-4a67-9e71-3c21f0e8f18a', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2025-12-31 06:27:56.728659+00'),
	('be380c2c-6f8d-41bd-90d0-eba89deced19', 'da75a3ca-9bf2-40d6-abd9-6e93656e3a07', '1e5409d1-7b90-402f-a378-5defb5e69f0f', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2025-12-31 06:27:56.728659+00'),
	('9b78dc94-8a3b-4fa7-ad6a-c4423aacace9', 'da75a3ca-9bf2-40d6-abd9-6e93656e3a07', 'a58edab7-b51c-41ee-8b89-ab15b9d92d7b', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2025-12-31 06:27:56.728659+00'),
	('5bbd8a24-a4be-44f3-a870-5c4993b2cc22', 'da75a3ca-9bf2-40d6-abd9-6e93656e3a07', 'a64da10d-c7f2-4c56-8d5c-c7ac93874af3', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2025-12-31 06:27:56.728659+00'),
	('ca9b9806-341d-40c4-bd3f-77832777bdf8', 'da75a3ca-9bf2-40d6-abd9-6e93656e3a07', '136cbae5-835c-4207-8dbb-f1d90eca3ce2', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2025-12-31 06:27:56.728659+00'),
	('899471a2-4f2d-4f01-8a50-a9ca633e6513', 'da75a3ca-9bf2-40d6-abd9-6e93656e3a07', '87cbfcfa-e4ad-4835-bc6d-26e4b3ac0d50', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2025-12-31 06:27:56.728659+00'),
	('270ac2ed-8432-4d6f-8687-f879f101199c', 'da75a3ca-9bf2-40d6-abd9-6e93656e3a07', 'a22ded09-947e-42d9-a2aa-dd1b5dba399b', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2025-12-31 06:27:56.728659+00'),
	('2684d84b-e7dc-43ae-9bba-39a05c72611c', 'da75a3ca-9bf2-40d6-abd9-6e93656e3a07', '7097e26c-64ba-44fb-a702-237d1d6bca0e', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2025-12-31 06:27:56.728659+00'),
	('ac00222a-de05-487a-ad3a-d62e94374b44', 'da75a3ca-9bf2-40d6-abd9-6e93656e3a07', '0bc8e766-f61a-44c2-85b3-18c335ba1c3d', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2025-12-31 06:27:56.728659+00'),
	('a13282b8-754c-4552-960f-7e3c5e9d7aeb', 'da75a3ca-9bf2-40d6-abd9-6e93656e3a07', '6704d963-ee43-4223-be0d-319dfdd3e7f1', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2025-12-31 06:27:56.728659+00'),
	('7afd2a3d-5530-4d8a-a125-591246be8c90', 'da75a3ca-9bf2-40d6-abd9-6e93656e3a07', '7b1ef263-5d23-49cd-bee2-b1bcbd749520', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2025-12-31 06:27:56.728659+00'),
	('f54a9b84-31c9-41a5-93f8-0f9e0bf6f453', 'da75a3ca-9bf2-40d6-abd9-6e93656e3a07', '174bf9e7-b99f-4c69-b3d0-b57dbe9817de', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2025-12-31 06:27:56.728659+00'),
	('c2a21137-d237-4d9c-91c3-2281ccdcb029', 'da75a3ca-9bf2-40d6-abd9-6e93656e3a07', 'd4552a21-983a-48b4-acb4-6322e652b721', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2025-12-31 06:27:56.728659+00'),
	('ebb87e5d-3478-46c8-9d22-d1d650f704bc', 'da75a3ca-9bf2-40d6-abd9-6e93656e3a07', '4603d122-804b-4eae-916b-2846ea09ecb1', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2025-12-31 06:27:56.728659+00'),
	('83989ec7-84ca-4d69-8cbd-85e632a41d92', 'da75a3ca-9bf2-40d6-abd9-6e93656e3a07', '3f47e9f2-4c92-4ae9-a365-e4b2cba6b291', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2025-12-31 06:27:56.728659+00'),
	('6123c2a6-68ba-4685-a10f-121496db338f', 'da75a3ca-9bf2-40d6-abd9-6e93656e3a07', 'a6327399-dd9c-485a-b9b7-651644bb1d60', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2025-12-31 06:27:56.728659+00'),
	('397e0ed2-9591-4558-8d09-d8c0ace30bcf', '85dd350e-2cc9-49cf-9e5b-e8ee124c6fa0', '4b8b9dcc-066d-4e3e-8f7d-3d01d008c500', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2025-12-31 07:55:08.669105+00'),
	('204b66e8-de3b-4322-80a5-28edad760cd9', '85dd350e-2cc9-49cf-9e5b-e8ee124c6fa0', 'f8ff0e9b-a5f2-4b87-8a58-0ed87838018b', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2025-12-31 07:55:08.669105+00'),
	('4b2b48bb-4af3-40e4-9784-5e6bd7d0f701', '85dd350e-2cc9-49cf-9e5b-e8ee124c6fa0', '8b6e4f30-55dd-45e1-bb23-d219be42cb3b', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2025-12-31 07:55:08.669105+00'),
	('31b8eb93-97b9-425f-85e4-d1396c500cba', '85dd350e-2cc9-49cf-9e5b-e8ee124c6fa0', '12944b53-a0ec-4b23-8f85-26987652bec7', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2025-12-31 07:55:08.669105+00'),
	('93b3cc8f-eeae-49cc-a87d-042942d9cc8c', '85dd350e-2cc9-49cf-9e5b-e8ee124c6fa0', '1132a748-8e6a-4cbe-bd2e-b631b08c5299', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2025-12-31 07:55:08.669105+00'),
	('c6f23d40-867d-4866-9656-868f337a920e', '85dd350e-2cc9-49cf-9e5b-e8ee124c6fa0', '6dfd3869-3f42-420d-a8b5-14db9d79ebbc', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2025-12-31 07:55:08.669105+00'),
	('2daa23b1-a8d1-4eac-8078-615d3ab4e0eb', '85dd350e-2cc9-49cf-9e5b-e8ee124c6fa0', '4ebef7d7-1ada-4fc0-b91f-57c998e6b986', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2025-12-31 07:55:08.669105+00'),
	('b2085d8f-6742-44c8-8cf1-2b422089bcb6', '85dd350e-2cc9-49cf-9e5b-e8ee124c6fa0', '54d5a20b-fe0b-4560-93cd-47b72affb71e', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2025-12-31 07:55:08.669105+00'),
	('42c7282f-bc66-4a99-8c69-981b1f1e32ec', '85dd350e-2cc9-49cf-9e5b-e8ee124c6fa0', '17daa5c0-9f5a-4a67-9e71-3c21f0e8f18a', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2025-12-31 07:55:08.669105+00'),
	('f59930ee-d59f-409a-bae9-24c562326b4b', '85dd350e-2cc9-49cf-9e5b-e8ee124c6fa0', 'a58edab7-b51c-41ee-8b89-ab15b9d92d7b', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2025-12-31 07:55:08.669105+00'),
	('2976055b-1568-4e5f-89ba-1818ef1bd15e', '85dd350e-2cc9-49cf-9e5b-e8ee124c6fa0', 'a64da10d-c7f2-4c56-8d5c-c7ac93874af3', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2025-12-31 07:55:08.669105+00'),
	('ad9a3df0-8a86-434b-8aca-ad0128291508', '85dd350e-2cc9-49cf-9e5b-e8ee124c6fa0', '136cbae5-835c-4207-8dbb-f1d90eca3ce2', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2025-12-31 07:55:08.669105+00'),
	('6d6a4d21-acec-4779-8a79-cf87fcc1934e', '85dd350e-2cc9-49cf-9e5b-e8ee124c6fa0', '87cbfcfa-e4ad-4835-bc6d-26e4b3ac0d50', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2025-12-31 07:55:08.669105+00'),
	('fe163f60-bc12-4e78-ad22-d6401071bf00', '85dd350e-2cc9-49cf-9e5b-e8ee124c6fa0', 'a22ded09-947e-42d9-a2aa-dd1b5dba399b', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2025-12-31 07:55:08.669105+00'),
	('5b7dded8-d72c-49e0-bfe0-5e323fa39881', '85dd350e-2cc9-49cf-9e5b-e8ee124c6fa0', '7097e26c-64ba-44fb-a702-237d1d6bca0e', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2025-12-31 07:55:08.669105+00'),
	('26e7425e-21ff-4b94-a63b-147f2b6f3d77', '85dd350e-2cc9-49cf-9e5b-e8ee124c6fa0', '0bc8e766-f61a-44c2-85b3-18c335ba1c3d', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2025-12-31 07:55:08.669105+00'),
	('0cff085f-d946-4ac6-be3d-ed270f1ac434', '85dd350e-2cc9-49cf-9e5b-e8ee124c6fa0', '6704d963-ee43-4223-be0d-319dfdd3e7f1', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2025-12-31 07:55:08.669105+00'),
	('3785bec8-abbf-4b84-8cfd-c59a54d1a2a3', '85dd350e-2cc9-49cf-9e5b-e8ee124c6fa0', '7b1ef263-5d23-49cd-bee2-b1bcbd749520', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2025-12-31 07:55:08.669105+00'),
	('e9470a76-f561-4d90-8af0-4d67ab4ba93a', '85dd350e-2cc9-49cf-9e5b-e8ee124c6fa0', '174bf9e7-b99f-4c69-b3d0-b57dbe9817de', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2025-12-31 07:55:08.669105+00'),
	('da9773c4-d787-4c18-8ae7-d1096edcf15b', '85dd350e-2cc9-49cf-9e5b-e8ee124c6fa0', 'd4552a21-983a-48b4-acb4-6322e652b721', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2025-12-31 07:55:08.669105+00'),
	('c62c763d-99c3-45f4-8de4-62a7fbbe021e', '85dd350e-2cc9-49cf-9e5b-e8ee124c6fa0', '4603d122-804b-4eae-916b-2846ea09ecb1', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2025-12-31 07:55:08.669105+00'),
	('aa29401c-d6c3-4801-a7c8-190e8c81d31a', '85dd350e-2cc9-49cf-9e5b-e8ee124c6fa0', '3f47e9f2-4c92-4ae9-a365-e4b2cba6b291', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2025-12-31 07:55:08.669105+00'),
	('96678c1e-cbfd-4506-a606-0879b84c0020', '85dd350e-2cc9-49cf-9e5b-e8ee124c6fa0', 'a6327399-dd9c-485a-b9b7-651644bb1d60', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2025-12-31 07:55:08.669105+00'),
	('68c3883b-946f-4dfc-a018-f7b4ff91b5cd', 'e7782d34-d5a7-472d-8f94-e5d0ad54e8da', '12489aca-1a63-4703-8131-2ef8c8a8f19a', '7e831a14-955b-47dc-9055-3f263b57e41d', NULL, NULL, '2026-01-07 09:10:39.01164+00'),
	('b9a1d428-3038-4068-b847-a4259f78db66', 'e7782d34-d5a7-472d-8f94-e5d0ad54e8da', 'a05fc306-e699-42c8-835e-244fa203e018', '7e831a14-955b-47dc-9055-3f263b57e41d', NULL, NULL, '2026-01-07 09:10:39.01164+00'),
	('abab84fe-21e8-4fdf-b29b-921dd976084b', 'e7782d34-d5a7-472d-8f94-e5d0ad54e8da', 'f14c8f39-9715-4327-82f9-81144f381873', '7e831a14-955b-47dc-9055-3f263b57e41d', NULL, NULL, '2026-01-07 09:10:39.01164+00'),
	('78a96073-134b-442c-b4ce-d578c7761a2a', 'e7782d34-d5a7-472d-8f94-e5d0ad54e8da', 'eda28db7-3427-4b7f-a6ea-6504213671bd', '7e831a14-955b-47dc-9055-3f263b57e41d', NULL, NULL, '2026-01-07 09:10:39.01164+00'),
	('ba303029-79f1-4925-8648-b2e43b734855', 'e7782d34-d5a7-472d-8f94-e5d0ad54e8da', '02c5d509-4f84-4d50-921c-11e6422c76b1', '7e831a14-955b-47dc-9055-3f263b57e41d', NULL, NULL, '2026-01-07 09:10:39.01164+00'),
	('3f88d38e-9daa-4d37-95de-787b7c596eb0', 'e7782d34-d5a7-472d-8f94-e5d0ad54e8da', 'cb302bdf-64c7-4716-8398-b7bcba532535', '7e831a14-955b-47dc-9055-3f263b57e41d', NULL, NULL, '2026-01-07 09:10:39.01164+00'),
	('c2a38662-f3d3-454d-8c05-07738facfbb5', 'e7782d34-d5a7-472d-8f94-e5d0ad54e8da', '3b5e83e3-ada0-4019-a041-af6cb12b9dcd', '7e831a14-955b-47dc-9055-3f263b57e41d', NULL, NULL, '2026-01-07 09:10:39.01164+00'),
	('0f7b2585-3403-4c63-a206-99f31462b226', 'e7782d34-d5a7-472d-8f94-e5d0ad54e8da', 'cae19350-6971-44bc-b718-8a890155160c', '7e831a14-955b-47dc-9055-3f263b57e41d', NULL, NULL, '2026-01-07 09:10:39.01164+00'),
	('ca092f21-1fc0-485a-907d-f54174a82e73', 'e7782d34-d5a7-472d-8f94-e5d0ad54e8da', '2a924222-16ab-477c-b504-53b1df64af86', '7e831a14-955b-47dc-9055-3f263b57e41d', NULL, NULL, '2026-01-07 09:10:39.01164+00'),
	('8b15297b-fa73-47eb-99e1-28a44a3db013', 'e7782d34-d5a7-472d-8f94-e5d0ad54e8da', '25c82ebd-9edd-471b-8769-308663143aae', '7e831a14-955b-47dc-9055-3f263b57e41d', NULL, NULL, '2026-01-07 09:10:39.01164+00'),
	('8686af18-d741-40d7-b103-efb778595b2b', 'e7782d34-d5a7-472d-8f94-e5d0ad54e8da', '1a033fcf-d0a8-48c4-997d-f163de07ce8c', '7e831a14-955b-47dc-9055-3f263b57e41d', NULL, NULL, '2026-01-07 09:10:39.01164+00'),
	('f117a33f-44d3-4997-b389-436af3247610', 'e7782d34-d5a7-472d-8f94-e5d0ad54e8da', 'fb91a849-c7b1-4d47-9c51-b51e7b6f982f', '7e831a14-955b-47dc-9055-3f263b57e41d', NULL, NULL, '2026-01-07 09:10:39.01164+00'),
	('28ead420-1605-453e-ac3e-6c8622528b05', 'e7782d34-d5a7-472d-8f94-e5d0ad54e8da', 'd15e29d5-5f71-4303-9ca7-f897bce25004', '7e831a14-955b-47dc-9055-3f263b57e41d', NULL, NULL, '2026-01-07 09:10:39.01164+00'),
	('9901c688-796c-49f7-885b-9f347f0aec78', 'e7782d34-d5a7-472d-8f94-e5d0ad54e8da', '8af0c1c9-14e6-4151-a6b5-33a7596d447c', '7e831a14-955b-47dc-9055-3f263b57e41d', NULL, NULL, '2026-01-07 09:10:39.01164+00'),
	('cce2570e-0bd6-4494-9f9f-5eb8c4d15d55', 'e7782d34-d5a7-472d-8f94-e5d0ad54e8da', '98720167-bb8b-4907-b855-2f8cfb1187bc', '7e831a14-955b-47dc-9055-3f263b57e41d', NULL, NULL, '2026-01-07 09:10:39.01164+00'),
	('76b53e03-35fb-49e8-a0a6-19fba5be7232', 'b4fe5f92-95a5-4d81-8212-b3c9334329ce', 'c31aa63f-1318-41ea-b3b7-b6322328fceb', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', NULL, NULL, '2026-01-07 12:39:49.988137+00'),
	('c4af0fc2-2065-4a6d-93db-5a38de664b45', 'b48fedca-8be3-471a-b65b-2e4b4d8d6e84', 'ebe67a37-4163-4230-8693-30522adc8f7d', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', NULL, NULL, '2026-01-08 09:11:20.036221+00'),
	('1a3a4120-e32c-49ca-815b-267cd5a307aa', 'e6ca4f2a-231c-4033-9c17-901d3b84b7ed', '4b8b9dcc-066d-4e3e-8f7d-3d01d008c500', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2026-01-09 09:26:38.027565+00'),
	('fcc59f7a-fe81-4ce3-ae42-a74b073589ef', 'e6ca4f2a-231c-4033-9c17-901d3b84b7ed', 'f8ff0e9b-a5f2-4b87-8a58-0ed87838018b', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2026-01-09 09:26:38.027565+00'),
	('4726f4eb-71ea-4473-9cfa-26a5b7881286', 'e6ca4f2a-231c-4033-9c17-901d3b84b7ed', '8b6e4f30-55dd-45e1-bb23-d219be42cb3b', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2026-01-09 09:26:38.027565+00'),
	('4d579f2e-c3ef-4e10-abca-c7d4b4021df7', 'e6ca4f2a-231c-4033-9c17-901d3b84b7ed', '12944b53-a0ec-4b23-8f85-26987652bec7', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2026-01-09 09:26:38.027565+00'),
	('06ecbdd6-65e5-47be-9169-1b8e311ba8e7', 'e6ca4f2a-231c-4033-9c17-901d3b84b7ed', '1132a748-8e6a-4cbe-bd2e-b631b08c5299', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2026-01-09 09:26:38.027565+00'),
	('9c710c01-0b7f-4781-a699-2dd8ff0e4814', 'e6ca4f2a-231c-4033-9c17-901d3b84b7ed', '6dfd3869-3f42-420d-a8b5-14db9d79ebbc', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2026-01-09 09:26:38.027565+00'),
	('2549044a-7cfc-49e5-8020-be6327f72d9b', 'e6ca4f2a-231c-4033-9c17-901d3b84b7ed', '4ebef7d7-1ada-4fc0-b91f-57c998e6b986', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2026-01-09 09:26:38.027565+00'),
	('a5e1df09-b9ed-4346-b1c2-95914675a4b1', 'e6ca4f2a-231c-4033-9c17-901d3b84b7ed', '54d5a20b-fe0b-4560-93cd-47b72affb71e', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2026-01-09 09:26:38.027565+00'),
	('b1b3cf77-0928-427b-be85-98fe99d7c71c', 'e6ca4f2a-231c-4033-9c17-901d3b84b7ed', '17daa5c0-9f5a-4a67-9e71-3c21f0e8f18a', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2026-01-09 09:26:38.027565+00'),
	('6d729a4d-78ca-46d7-9853-8cad400dc283', 'e6ca4f2a-231c-4033-9c17-901d3b84b7ed', '1e5409d1-7b90-402f-a378-5defb5e69f0f', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2026-01-09 09:26:38.027565+00'),
	('543c08de-225c-497a-980e-10c711c8370c', 'e6ca4f2a-231c-4033-9c17-901d3b84b7ed', 'a58edab7-b51c-41ee-8b89-ab15b9d92d7b', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2026-01-09 09:26:38.027565+00'),
	('1436fa04-7d83-4f21-8a14-c8525cf2a590', 'e6ca4f2a-231c-4033-9c17-901d3b84b7ed', 'a64da10d-c7f2-4c56-8d5c-c7ac93874af3', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2026-01-09 09:26:38.027565+00'),
	('8b1b3812-680d-4d35-9aa1-85132cc8b7ad', 'e6ca4f2a-231c-4033-9c17-901d3b84b7ed', '136cbae5-835c-4207-8dbb-f1d90eca3ce2', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2026-01-09 09:26:38.027565+00'),
	('361d5a18-694e-4421-b234-1e65eb218fce', 'e6ca4f2a-231c-4033-9c17-901d3b84b7ed', '87cbfcfa-e4ad-4835-bc6d-26e4b3ac0d50', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2026-01-09 09:26:38.027565+00'),
	('171e5604-4f3a-4c51-a611-40a7b6d7eddc', 'e6ca4f2a-231c-4033-9c17-901d3b84b7ed', 'a22ded09-947e-42d9-a2aa-dd1b5dba399b', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2026-01-09 09:26:38.027565+00'),
	('7cd57113-a676-428d-80fa-0f80919443ed', 'e6ca4f2a-231c-4033-9c17-901d3b84b7ed', '7097e26c-64ba-44fb-a702-237d1d6bca0e', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2026-01-09 09:26:38.027565+00'),
	('bb7f44b1-5753-4004-88a1-12ba7393d710', 'e6ca4f2a-231c-4033-9c17-901d3b84b7ed', '0bc8e766-f61a-44c2-85b3-18c335ba1c3d', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2026-01-09 09:26:38.027565+00'),
	('65d0b465-938e-430b-9cd7-7fdebae429cf', 'e6ca4f2a-231c-4033-9c17-901d3b84b7ed', '6704d963-ee43-4223-be0d-319dfdd3e7f1', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2026-01-09 09:26:38.027565+00'),
	('4896d09b-fd2d-489a-9b56-e865ed8ca682', 'e6ca4f2a-231c-4033-9c17-901d3b84b7ed', '7b1ef263-5d23-49cd-bee2-b1bcbd749520', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2026-01-09 09:26:38.027565+00'),
	('76479a76-6cda-4d68-80b5-37c2c1ce87a2', 'e6ca4f2a-231c-4033-9c17-901d3b84b7ed', '174bf9e7-b99f-4c69-b3d0-b57dbe9817de', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2026-01-09 09:26:38.027565+00'),
	('217871d8-55ed-41db-aacc-9135c6edfa6c', 'e6ca4f2a-231c-4033-9c17-901d3b84b7ed', 'd4552a21-983a-48b4-acb4-6322e652b721', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2026-01-09 09:26:38.027565+00'),
	('65cd1d75-8ac0-43ac-a1f1-36fa3d0b00ce', 'e6ca4f2a-231c-4033-9c17-901d3b84b7ed', '4603d122-804b-4eae-916b-2846ea09ecb1', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2026-01-09 09:26:38.027565+00'),
	('3e3afea5-75bc-4b59-9772-c1324cd11aaf', 'e6ca4f2a-231c-4033-9c17-901d3b84b7ed', '3f47e9f2-4c92-4ae9-a365-e4b2cba6b291', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2026-01-09 09:26:38.027565+00'),
	('e1087ee7-e232-4ab4-a677-821eb0dfc0a8', 'e6ca4f2a-231c-4033-9c17-901d3b84b7ed', 'a6327399-dd9c-485a-b9b7-651644bb1d60', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2026-01-09 09:26:38.027565+00'),
	('569f0487-3975-4617-b5aa-4c02026d499b', '949695db-7393-4867-87a9-cf8fde6e647e', '7b1ef263-5d23-49cd-bee2-b1bcbd749520', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2026-01-09 09:34:39.223848+00'),
	('1c89fcb5-ddd8-4d5a-af5f-16729faa5ce7', '949695db-7393-4867-87a9-cf8fde6e647e', '0bc8e766-f61a-44c2-85b3-18c335ba1c3d', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2026-01-09 09:34:39.223848+00'),
	('b6aba17e-c013-4dc9-bb0d-bb64967c2244', '949695db-7393-4867-87a9-cf8fde6e647e', '7097e26c-64ba-44fb-a702-237d1d6bca0e', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2026-01-09 09:34:39.223848+00'),
	('4b48b936-ac8e-4d8b-a259-b65935aafed7', '949695db-7393-4867-87a9-cf8fde6e647e', '8b6e4f30-55dd-45e1-bb23-d219be42cb3b', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2026-01-09 09:34:39.223848+00'),
	('47047438-7219-46a6-b934-87d16523e8a0', '949695db-7393-4867-87a9-cf8fde6e647e', 'a6327399-dd9c-485a-b9b7-651644bb1d60', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2026-01-09 09:34:39.223848+00'),
	('f6fa4dd0-ecd7-42ed-aa32-a7cdb243ed49', '949695db-7393-4867-87a9-cf8fde6e647e', '1132a748-8e6a-4cbe-bd2e-b631b08c5299', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2026-01-09 09:34:39.223848+00'),
	('43a8922d-fcfd-4dc4-990c-220bcd735969', '949695db-7393-4867-87a9-cf8fde6e647e', '12944b53-a0ec-4b23-8f85-26987652bec7', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2026-01-09 09:34:39.223848+00'),
	('c7104ce0-21ee-4c61-9558-16d336aeac12', '949695db-7393-4867-87a9-cf8fde6e647e', '1e5409d1-7b90-402f-a378-5defb5e69f0f', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2026-01-09 09:34:39.223848+00'),
	('5c382045-6410-45aa-8912-065b4f744161', '949695db-7393-4867-87a9-cf8fde6e647e', 'f8ff0e9b-a5f2-4b87-8a58-0ed87838018b', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2026-01-09 09:34:39.223848+00'),
	('da9a9ead-9c7e-47f8-8276-5fb37d894325', '949695db-7393-4867-87a9-cf8fde6e647e', '4ebef7d7-1ada-4fc0-b91f-57c998e6b986', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2026-01-09 09:34:39.223848+00'),
	('fbe95461-90d8-4f0d-af2d-a48f2525c7ab', '949695db-7393-4867-87a9-cf8fde6e647e', '6dfd3869-3f42-420d-a8b5-14db9d79ebbc', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2026-01-09 09:34:39.223848+00'),
	('f2d73457-9d9d-4388-b621-d10df5ca018c', '949695db-7393-4867-87a9-cf8fde6e647e', 'd4552a21-983a-48b4-acb4-6322e652b721', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2026-01-09 09:34:39.223848+00'),
	('1a3bd88f-e8a0-4a63-8110-bdedcd320def', '949695db-7393-4867-87a9-cf8fde6e647e', 'a58edab7-b51c-41ee-8b89-ab15b9d92d7b', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2026-01-09 09:34:39.223848+00'),
	('4611c6d0-f7df-4e02-a42c-2bf2bc636224', '949695db-7393-4867-87a9-cf8fde6e647e', '136cbae5-835c-4207-8dbb-f1d90eca3ce2', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2026-01-09 09:34:39.223848+00'),
	('f4ab90a9-e595-448a-8216-e5b65d75e286', '949695db-7393-4867-87a9-cf8fde6e647e', '17daa5c0-9f5a-4a67-9e71-3c21f0e8f18a', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2026-01-09 09:34:39.223848+00'),
	('79865d76-4994-4b02-977b-0593df58e921', '949695db-7393-4867-87a9-cf8fde6e647e', '3f47e9f2-4c92-4ae9-a365-e4b2cba6b291', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2026-01-09 09:34:39.223848+00'),
	('b1b80887-6521-4d62-abed-f0f978a8841f', '949695db-7393-4867-87a9-cf8fde6e647e', '4b8b9dcc-066d-4e3e-8f7d-3d01d008c500', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2026-01-09 09:34:39.223848+00'),
	('7c47d18c-99af-46a4-a48f-30ddc8ecb817', '949695db-7393-4867-87a9-cf8fde6e647e', '6704d963-ee43-4223-be0d-319dfdd3e7f1', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2026-01-09 09:34:39.223848+00'),
	('de5cf960-ec23-4d5b-8f6f-ed758c715d40', '949695db-7393-4867-87a9-cf8fde6e647e', 'a64da10d-c7f2-4c56-8d5c-c7ac93874af3', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2026-01-09 09:34:39.223848+00'),
	('938eb38a-6efa-4b3c-bf30-76704f58631b', '949695db-7393-4867-87a9-cf8fde6e647e', '174bf9e7-b99f-4c69-b3d0-b57dbe9817de', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2026-01-09 09:34:39.223848+00'),
	('be447d8e-f288-4f0a-b77a-e1a4cc2ed662', '949695db-7393-4867-87a9-cf8fde6e647e', '87cbfcfa-e4ad-4835-bc6d-26e4b3ac0d50', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2026-01-09 09:34:39.223848+00'),
	('6524d9a7-d38f-469b-87cf-34971c2f9562', '949695db-7393-4867-87a9-cf8fde6e647e', '4603d122-804b-4eae-916b-2846ea09ecb1', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2026-01-09 09:34:39.223848+00'),
	('2329f808-5af6-4501-876d-0804e99a2a24', '949695db-7393-4867-87a9-cf8fde6e647e', 'a22ded09-947e-42d9-a2aa-dd1b5dba399b', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2026-01-09 09:34:39.223848+00'),
	('24d6c763-f5bf-487e-8daf-67e16baadb0b', '949695db-7393-4867-87a9-cf8fde6e647e', '54d5a20b-fe0b-4560-93cd-47b72affb71e', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2026-01-09 09:34:39.223848+00'),
	('081b6a94-2d1a-40ca-adea-e43da15eda52', 'e6ca4f2a-231c-4033-9c17-901d3b84b7ed', 'cb302bdf-64c7-4716-8398-b7bcba532535', '7e831a14-955b-47dc-9055-3f263b57e41d', NULL, NULL, '2026-01-09 09:42:27.572646+00'),
	('ad73e35a-8b24-4090-b345-b21501981b79', 'e6ca4f2a-231c-4033-9c17-901d3b84b7ed', 'eda28db7-3427-4b7f-a6ea-6504213671bd', '7e831a14-955b-47dc-9055-3f263b57e41d', NULL, NULL, '2026-01-09 09:42:27.572646+00'),
	('ccb40d70-ef06-4a5c-85d7-8ed113d3dbe6', 'b7131e5e-e961-4fd3-9b91-046bb1953a5b', 'ebe67a37-4163-4230-8693-30522adc8f7d', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', NULL, NULL, '2026-01-09 09:42:27.572646+00'),
	('44bccef5-9438-4e3f-9bd5-b04453108094', 'b7131e5e-e961-4fd3-9b91-046bb1953a5b', '1a033fcf-d0a8-48c4-997d-f163de07ce8c', '7e831a14-955b-47dc-9055-3f263b57e41d', NULL, NULL, '2026-01-09 09:42:27.572646+00'),
	('abbc52d5-bddd-4c66-bc29-4fcd3ccf2431', 'e6ca4f2a-231c-4033-9c17-901d3b84b7ed', '8af0c1c9-14e6-4151-a6b5-33a7596d447c', '7e831a14-955b-47dc-9055-3f263b57e41d', NULL, NULL, '2026-01-09 09:42:27.572646+00'),
	('bc872a06-d729-4ee9-bf13-c5cde967d9db', 'e6ca4f2a-231c-4033-9c17-901d3b84b7ed', '12489aca-1a63-4703-8131-2ef8c8a8f19a', '7e831a14-955b-47dc-9055-3f263b57e41d', NULL, NULL, '2026-01-09 09:42:27.572646+00'),
	('30195a86-4936-423d-a06a-a8a01088c987', '949695db-7393-4867-87a9-cf8fde6e647e', 'ebe67a37-4163-4230-8693-30522adc8f7d', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', NULL, NULL, '2026-01-09 09:42:27.572646+00'),
	('dc2ca3ae-e214-46fb-b6f9-4cd646ec304e', '949695db-7393-4867-87a9-cf8fde6e647e', '1a033fcf-d0a8-48c4-997d-f163de07ce8c', '7e831a14-955b-47dc-9055-3f263b57e41d', NULL, NULL, '2026-01-09 09:42:27.572646+00'),
	('68543658-79d2-4131-b45f-dcf771108842', 'e6ca4f2a-231c-4033-9c17-901d3b84b7ed', '02c5d509-4f84-4d50-921c-11e6422c76b1', '7e831a14-955b-47dc-9055-3f263b57e41d', NULL, NULL, '2026-01-09 09:42:27.572646+00'),
	('3b848266-cfb0-4d7a-97e6-53ce1c62d68b', 'e6ca4f2a-231c-4033-9c17-901d3b84b7ed', 'fb91a849-c7b1-4d47-9c51-b51e7b6f982f', '7e831a14-955b-47dc-9055-3f263b57e41d', NULL, NULL, '2026-01-09 09:42:27.572646+00'),
	('0bf75f1a-790b-44f7-b33e-8fad429348f4', 'b7131e5e-e961-4fd3-9b91-046bb1953a5b', 'cae19350-6971-44bc-b718-8a890155160c', '7e831a14-955b-47dc-9055-3f263b57e41d', NULL, NULL, '2026-01-09 09:42:27.572646+00'),
	('76c9cfd8-6c25-4a28-8f7e-a48df5c54d16', '949695db-7393-4867-87a9-cf8fde6e647e', 'cae19350-6971-44bc-b718-8a890155160c', '7e831a14-955b-47dc-9055-3f263b57e41d', NULL, NULL, '2026-01-09 09:42:27.572646+00'),
	('07f77c76-cae9-422b-b884-2596d8951e8f', '949695db-7393-4867-87a9-cf8fde6e647e', '3b5e83e3-ada0-4019-a041-af6cb12b9dcd', '7e831a14-955b-47dc-9055-3f263b57e41d', NULL, NULL, '2026-01-09 09:42:27.572646+00'),
	('c1d35519-f38d-48e3-9862-9a4d7574d9a6', 'b7131e5e-e961-4fd3-9b91-046bb1953a5b', 'f14c8f39-9715-4327-82f9-81144f381873', '7e831a14-955b-47dc-9055-3f263b57e41d', NULL, NULL, '2026-01-09 09:42:27.572646+00'),
	('aee33dda-2d89-46f7-b98a-aafe93818cbb', '949695db-7393-4867-87a9-cf8fde6e647e', 'a05fc306-e699-42c8-835e-244fa203e018', '7e831a14-955b-47dc-9055-3f263b57e41d', NULL, NULL, '2026-01-09 09:42:27.572646+00'),
	('70ed203a-8ef1-4c51-96b1-ef27a819e4a8', 'b7131e5e-e961-4fd3-9b91-046bb1953a5b', 'c31aa63f-1318-41ea-b3b7-b6322328fceb', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', NULL, NULL, '2026-01-09 09:42:27.572646+00'),
	('54539192-8fb9-48b9-8915-b2909e0317bc', 'e6ca4f2a-231c-4033-9c17-901d3b84b7ed', 'd15e29d5-5f71-4303-9ca7-f897bce25004', '7e831a14-955b-47dc-9055-3f263b57e41d', NULL, NULL, '2026-01-09 09:42:27.572646+00'),
	('9dee8e32-2480-423e-a7c4-a8ec65778fd1', 'e6ca4f2a-231c-4033-9c17-901d3b84b7ed', '25c82ebd-9edd-471b-8769-308663143aae', '7e831a14-955b-47dc-9055-3f263b57e41d', NULL, NULL, '2026-01-09 09:42:27.572646+00'),
	('8aca9b89-40e3-44ac-ba8b-ca1a4b5f814b', 'e6ca4f2a-231c-4033-9c17-901d3b84b7ed', '2a924222-16ab-477c-b504-53b1df64af86', '7e831a14-955b-47dc-9055-3f263b57e41d', NULL, NULL, '2026-01-09 09:42:27.572646+00'),
	('65ec0422-b005-4aa1-bd99-24e8f38d171c', 'b7131e5e-e961-4fd3-9b91-046bb1953a5b', '3b5e83e3-ada0-4019-a041-af6cb12b9dcd', '7e831a14-955b-47dc-9055-3f263b57e41d', NULL, NULL, '2026-01-09 09:42:27.572646+00'),
	('831fb35f-c626-456b-b3a6-0b695935afea', '949695db-7393-4867-87a9-cf8fde6e647e', 'c31aa63f-1318-41ea-b3b7-b6322328fceb', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', NULL, NULL, '2026-01-09 09:42:27.572646+00'),
	('70edaed4-0912-4394-a851-96dfdc3cb08b', 'b7131e5e-e961-4fd3-9b91-046bb1953a5b', 'a05fc306-e699-42c8-835e-244fa203e018', '7e831a14-955b-47dc-9055-3f263b57e41d', NULL, NULL, '2026-01-09 09:42:27.572646+00'),
	('498da4a3-19e2-48ae-9cb2-15c6d7838d5a', '949695db-7393-4867-87a9-cf8fde6e647e', 'f14c8f39-9715-4327-82f9-81144f381873', '7e831a14-955b-47dc-9055-3f263b57e41d', NULL, NULL, '2026-01-09 09:42:27.572646+00'),
	('f6defb86-655d-48da-8432-d772b94d8c7f', 'e6ca4f2a-231c-4033-9c17-901d3b84b7ed', '98720167-bb8b-4907-b855-2f8cfb1187bc', '7e831a14-955b-47dc-9055-3f263b57e41d', NULL, NULL, '2026-01-09 09:42:27.572646+00'),
	('d5b410cd-d301-4ac8-a0bc-34bc80536d5d', 'e6ca4f2a-231c-4033-9c17-901d3b84b7ed', 'cae19350-6971-44bc-b718-8a890155160c', '7e831a14-955b-47dc-9055-3f263b57e41d', NULL, NULL, '2026-01-09 09:42:27.572646+00'),
	('31786777-ac89-4b44-91c6-066ec1d4f4f0', 'b7131e5e-e961-4fd3-9b91-046bb1953a5b', 'fb91a849-c7b1-4d47-9c51-b51e7b6f982f', '7e831a14-955b-47dc-9055-3f263b57e41d', NULL, NULL, '2026-01-09 09:42:27.572646+00'),
	('0234ed00-c6a5-49f5-afaa-1112ec59d201', '949695db-7393-4867-87a9-cf8fde6e647e', 'fb91a849-c7b1-4d47-9c51-b51e7b6f982f', '7e831a14-955b-47dc-9055-3f263b57e41d', NULL, NULL, '2026-01-09 09:42:27.572646+00'),
	('d88e0231-df3a-4f40-aaf4-4858203a6837', '949695db-7393-4867-87a9-cf8fde6e647e', '98720167-bb8b-4907-b855-2f8cfb1187bc', '7e831a14-955b-47dc-9055-3f263b57e41d', NULL, NULL, '2026-01-09 09:42:27.572646+00'),
	('bad68e1c-4bc3-4a38-9dcf-5a8dafe17f15', 'e6ca4f2a-231c-4033-9c17-901d3b84b7ed', 'f14c8f39-9715-4327-82f9-81144f381873', '7e831a14-955b-47dc-9055-3f263b57e41d', NULL, NULL, '2026-01-09 09:42:27.572646+00'),
	('1f53f8bd-9971-4fad-9cba-630279c159fe', 'e6ca4f2a-231c-4033-9c17-901d3b84b7ed', 'c31aa63f-1318-41ea-b3b7-b6322328fceb', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', NULL, NULL, '2026-01-09 09:42:27.572646+00'),
	('590d8055-9a3e-4084-801e-9b467d708e06', '949695db-7393-4867-87a9-cf8fde6e647e', '25c82ebd-9edd-471b-8769-308663143aae', '7e831a14-955b-47dc-9055-3f263b57e41d', NULL, NULL, '2026-01-09 09:42:27.572646+00'),
	('fc3cad0e-c971-4322-ae6b-b869d67fb11d', '949695db-7393-4867-87a9-cf8fde6e647e', '2a924222-16ab-477c-b504-53b1df64af86', '7e831a14-955b-47dc-9055-3f263b57e41d', NULL, NULL, '2026-01-09 09:42:27.572646+00'),
	('ec4931ef-8373-40a1-a5fe-50e8ab389e53', '949695db-7393-4867-87a9-cf8fde6e647e', 'd15e29d5-5f71-4303-9ca7-f897bce25004', '7e831a14-955b-47dc-9055-3f263b57e41d', NULL, NULL, '2026-01-09 09:42:27.572646+00'),
	('7c906524-2a8d-4cc6-95f9-2460164954a8', 'e6ca4f2a-231c-4033-9c17-901d3b84b7ed', 'a05fc306-e699-42c8-835e-244fa203e018', '7e831a14-955b-47dc-9055-3f263b57e41d', NULL, NULL, '2026-01-09 09:42:27.572646+00'),
	('a215342f-383b-4aa2-8ce6-0d1b43a6b16e', 'b7131e5e-e961-4fd3-9b91-046bb1953a5b', '98720167-bb8b-4907-b855-2f8cfb1187bc', '7e831a14-955b-47dc-9055-3f263b57e41d', NULL, NULL, '2026-01-09 09:42:27.572646+00'),
	('28528c01-8da5-4ecf-9ac0-76a25212432b', 'b7131e5e-e961-4fd3-9b91-046bb1953a5b', 'd15e29d5-5f71-4303-9ca7-f897bce25004', '7e831a14-955b-47dc-9055-3f263b57e41d', NULL, NULL, '2026-01-09 09:42:27.572646+00'),
	('82583c90-bc71-42ef-a197-6b9a5173bcbd', 'b7131e5e-e961-4fd3-9b91-046bb1953a5b', '25c82ebd-9edd-471b-8769-308663143aae', '7e831a14-955b-47dc-9055-3f263b57e41d', NULL, NULL, '2026-01-09 09:42:27.572646+00'),
	('4004b845-de11-40bc-9027-2bdb5fac02d9', 'b7131e5e-e961-4fd3-9b91-046bb1953a5b', '2a924222-16ab-477c-b504-53b1df64af86', '7e831a14-955b-47dc-9055-3f263b57e41d', NULL, NULL, '2026-01-09 09:42:27.572646+00'),
	('183e43d3-2117-4d30-9022-f0f2fc993c3c', 'e6ca4f2a-231c-4033-9c17-901d3b84b7ed', '3b5e83e3-ada0-4019-a041-af6cb12b9dcd', '7e831a14-955b-47dc-9055-3f263b57e41d', NULL, NULL, '2026-01-09 09:42:27.572646+00'),
	('1216ef78-e2a6-4983-ad14-ed6b6a150650', 'b7131e5e-e961-4fd3-9b91-046bb1953a5b', 'eda28db7-3427-4b7f-a6ea-6504213671bd', '7e831a14-955b-47dc-9055-3f263b57e41d', NULL, NULL, '2026-01-09 09:42:27.572646+00'),
	('d43bca51-0642-44aa-912f-6a0337d85f8f', 'b7131e5e-e961-4fd3-9b91-046bb1953a5b', 'cb302bdf-64c7-4716-8398-b7bcba532535', '7e831a14-955b-47dc-9055-3f263b57e41d', NULL, NULL, '2026-01-09 09:42:27.572646+00'),
	('de8df13d-6bc3-4a58-9da2-87e2f3e4d1cc', '949695db-7393-4867-87a9-cf8fde6e647e', 'eda28db7-3427-4b7f-a6ea-6504213671bd', '7e831a14-955b-47dc-9055-3f263b57e41d', NULL, NULL, '2026-01-09 09:42:27.572646+00'),
	('ce8716c2-a909-4a8e-93e8-80e6985d1c92', '949695db-7393-4867-87a9-cf8fde6e647e', 'cb302bdf-64c7-4716-8398-b7bcba532535', '7e831a14-955b-47dc-9055-3f263b57e41d', NULL, NULL, '2026-01-09 09:42:27.572646+00'),
	('3079d728-1ce6-40ed-a0af-8c7e057c8e9b', 'b7131e5e-e961-4fd3-9b91-046bb1953a5b', '8af0c1c9-14e6-4151-a6b5-33a7596d447c', '7e831a14-955b-47dc-9055-3f263b57e41d', NULL, NULL, '2026-01-09 09:42:27.572646+00'),
	('5de270ad-787d-4058-8fc4-496f3e431092', '949695db-7393-4867-87a9-cf8fde6e647e', '02c5d509-4f84-4d50-921c-11e6422c76b1', '7e831a14-955b-47dc-9055-3f263b57e41d', NULL, NULL, '2026-01-09 09:42:27.572646+00'),
	('4d482c38-5e04-4075-acf5-d3ca316a194f', 'e6ca4f2a-231c-4033-9c17-901d3b84b7ed', '1a033fcf-d0a8-48c4-997d-f163de07ce8c', '7e831a14-955b-47dc-9055-3f263b57e41d', NULL, NULL, '2026-01-09 09:42:27.572646+00'),
	('1ade6dbf-7a61-4cd9-b0ba-aab9cb940350', 'e6ca4f2a-231c-4033-9c17-901d3b84b7ed', 'ebe67a37-4163-4230-8693-30522adc8f7d', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', NULL, NULL, '2026-01-09 09:42:27.572646+00'),
	('d345a0e0-906b-4371-873c-e2e864c27e60', '949695db-7393-4867-87a9-cf8fde6e647e', '12489aca-1a63-4703-8131-2ef8c8a8f19a', '7e831a14-955b-47dc-9055-3f263b57e41d', NULL, NULL, '2026-01-09 09:42:27.572646+00'),
	('948c530b-0bc1-4df6-b926-3e0ef29945f5', 'b7131e5e-e961-4fd3-9b91-046bb1953a5b', '02c5d509-4f84-4d50-921c-11e6422c76b1', '7e831a14-955b-47dc-9055-3f263b57e41d', NULL, NULL, '2026-01-09 09:42:27.572646+00'),
	('17d59e23-6489-4fab-80db-ded0e8a853fb', '949695db-7393-4867-87a9-cf8fde6e647e', '8af0c1c9-14e6-4151-a6b5-33a7596d447c', '7e831a14-955b-47dc-9055-3f263b57e41d', NULL, NULL, '2026-01-09 09:42:27.572646+00'),
	('dc197278-cc41-4b25-af7b-d426ad98c469', 'b7131e5e-e961-4fd3-9b91-046bb1953a5b', '12489aca-1a63-4703-8131-2ef8c8a8f19a', '7e831a14-955b-47dc-9055-3f263b57e41d', NULL, NULL, '2026-01-09 09:42:27.572646+00'),
	('6e50aab5-78b4-45bc-a908-fc5ec6296330', 'b7131e5e-e961-4fd3-9b91-046bb1953a5b', '7b1ef263-5d23-49cd-bee2-b1bcbd749520', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2026-01-09 10:18:07.791063+00'),
	('2e04fd5d-fb9e-4e9a-ae38-3d287196eb42', 'b7131e5e-e961-4fd3-9b91-046bb1953a5b', '0bc8e766-f61a-44c2-85b3-18c335ba1c3d', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2026-01-09 10:18:07.791063+00'),
	('58086108-b847-4846-b8eb-478084cf5979', 'b7131e5e-e961-4fd3-9b91-046bb1953a5b', '7097e26c-64ba-44fb-a702-237d1d6bca0e', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2026-01-09 10:18:07.791063+00'),
	('5d0a2f1e-d881-4138-b9da-faa76d11db67', 'b7131e5e-e961-4fd3-9b91-046bb1953a5b', '8b6e4f30-55dd-45e1-bb23-d219be42cb3b', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2026-01-09 10:18:07.791063+00'),
	('d0ba0b4d-b484-4525-a367-4aa8aaac850c', 'b7131e5e-e961-4fd3-9b91-046bb1953a5b', 'a6327399-dd9c-485a-b9b7-651644bb1d60', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2026-01-09 10:18:07.791063+00'),
	('805894da-c1a3-4d3b-9dff-e4c4f8d9f20e', 'b7131e5e-e961-4fd3-9b91-046bb1953a5b', '1132a748-8e6a-4cbe-bd2e-b631b08c5299', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2026-01-09 10:18:07.791063+00'),
	('f6ab124d-e50b-4737-b6dd-b9be22dfd102', 'b7131e5e-e961-4fd3-9b91-046bb1953a5b', '12944b53-a0ec-4b23-8f85-26987652bec7', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2026-01-09 10:18:07.791063+00'),
	('6a7bc6fd-4504-4ca2-b281-580c4105320c', 'b7131e5e-e961-4fd3-9b91-046bb1953a5b', '1e5409d1-7b90-402f-a378-5defb5e69f0f', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2026-01-09 10:18:07.791063+00'),
	('89a118b9-a738-440c-9cc1-5490451932ac', 'b7131e5e-e961-4fd3-9b91-046bb1953a5b', 'f8ff0e9b-a5f2-4b87-8a58-0ed87838018b', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2026-01-09 10:18:07.791063+00'),
	('be9976ca-66fa-428c-aaad-6ea95f421add', 'b7131e5e-e961-4fd3-9b91-046bb1953a5b', '4ebef7d7-1ada-4fc0-b91f-57c998e6b986', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2026-01-09 10:18:07.791063+00'),
	('36ea052a-fdfe-4210-a846-b72c509d9375', 'b7131e5e-e961-4fd3-9b91-046bb1953a5b', '6dfd3869-3f42-420d-a8b5-14db9d79ebbc', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2026-01-09 10:18:07.791063+00'),
	('6a78ed26-b387-4ff8-8b16-38dcb0fb731e', 'b7131e5e-e961-4fd3-9b91-046bb1953a5b', 'd4552a21-983a-48b4-acb4-6322e652b721', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2026-01-09 10:18:07.791063+00'),
	('7646963c-d2cf-4c05-84fc-b8b6f252fd7a', 'b7131e5e-e961-4fd3-9b91-046bb1953a5b', 'a58edab7-b51c-41ee-8b89-ab15b9d92d7b', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2026-01-09 10:18:07.791063+00'),
	('cdf23279-d008-4b9d-a56f-9d8980bfdb14', 'b7131e5e-e961-4fd3-9b91-046bb1953a5b', '136cbae5-835c-4207-8dbb-f1d90eca3ce2', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2026-01-09 10:18:07.791063+00'),
	('9720b553-c90d-4020-b2e9-d7369c7ad308', 'b7131e5e-e961-4fd3-9b91-046bb1953a5b', '17daa5c0-9f5a-4a67-9e71-3c21f0e8f18a', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2026-01-09 10:18:07.791063+00'),
	('a4c7d69e-04f9-4bc1-9de6-a67803b7b1e4', 'b7131e5e-e961-4fd3-9b91-046bb1953a5b', '3f47e9f2-4c92-4ae9-a365-e4b2cba6b291', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2026-01-09 10:18:07.791063+00'),
	('c292a5f3-5c74-4ede-b2fc-8779a6ef40a8', 'b7131e5e-e961-4fd3-9b91-046bb1953a5b', '4b8b9dcc-066d-4e3e-8f7d-3d01d008c500', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2026-01-09 10:18:07.791063+00'),
	('1079464d-9dcc-4f55-9c54-a774811e00bd', 'b7131e5e-e961-4fd3-9b91-046bb1953a5b', '6704d963-ee43-4223-be0d-319dfdd3e7f1', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2026-01-09 10:18:07.791063+00'),
	('8bc4337a-54e0-4074-b092-51a90298193a', 'b7131e5e-e961-4fd3-9b91-046bb1953a5b', 'a64da10d-c7f2-4c56-8d5c-c7ac93874af3', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2026-01-09 10:18:07.791063+00'),
	('ad004d8a-bacf-4b39-8315-ad9622f3fefb', 'b7131e5e-e961-4fd3-9b91-046bb1953a5b', '174bf9e7-b99f-4c69-b3d0-b57dbe9817de', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2026-01-09 10:18:07.791063+00'),
	('f38beac6-3ed5-41ea-be7f-251f831e4fda', 'b7131e5e-e961-4fd3-9b91-046bb1953a5b', '87cbfcfa-e4ad-4835-bc6d-26e4b3ac0d50', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2026-01-09 10:18:07.791063+00'),
	('ee6ed3de-4e14-4f20-bc3e-d46de4821cfe', 'b7131e5e-e961-4fd3-9b91-046bb1953a5b', '4603d122-804b-4eae-916b-2846ea09ecb1', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2026-01-09 10:18:07.791063+00'),
	('0a4322d4-391b-49cc-9496-bfbfde770f11', 'b7131e5e-e961-4fd3-9b91-046bb1953a5b', 'a22ded09-947e-42d9-a2aa-dd1b5dba399b', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2026-01-09 10:18:07.791063+00'),
	('e947046e-6e43-4e55-a474-cdbdc5fbc688', 'b7131e5e-e961-4fd3-9b91-046bb1953a5b', '54d5a20b-fe0b-4560-93cd-47b72affb71e', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2026-01-09 10:18:07.791063+00'),
	('c84c91d5-f9c8-4c10-87c3-e3a58ba80321', 'b7131e5e-e961-4fd3-9b91-046bb1953a5b', 'a5547993-93ed-4e3e-93bd-d741ed98d8f3', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', 9699.84, NULL, '2026-01-14 10:19:45.510204+00'),
	('8c712aa7-1f16-4b01-aa47-6092e19dcada', 'b7131e5e-e961-4fd3-9b91-046bb1953a5b', 'e4bce538-dd19-4a8c-aff0-922f891c7fea', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', 25873.92, NULL, '2026-01-14 10:19:45.510204+00'),
	('2ef36dcd-10c8-4f3d-813b-da71ea4fd8d7', 'b7131e5e-e961-4fd3-9b91-046bb1953a5b', 'ee9051eb-6fa5-41b4-bf8e-21adbba14a23', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', 9699.84, NULL, '2026-01-14 10:19:45.510204+00'),
	('14bf3d5c-9d76-418b-b06c-be5f3a07b6b3', 'b7131e5e-e961-4fd3-9b91-046bb1953a5b', 'f5d3980b-3326-48b8-8fb4-27f5addf6748', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', 21024.00, NULL, '2026-01-14 10:19:45.510204+00'),
	('64d42cfe-96cd-4bcf-8133-4215b62ecc9d', 'b7131e5e-e961-4fd3-9b91-046bb1953a5b', '9b368e22-17b9-4901-a5bb-e8d24c1cd417', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', 5896.80, NULL, '2026-01-19 06:09:25.066838+00'),
	('2732802e-4ef5-48a1-bea9-099646195271', 'b7131e5e-e961-4fd3-9b91-046bb1953a5b', '0cfa526f-326f-40f3-83d8-b455748fb653', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', 9435.00, NULL, '2026-01-19 06:09:25.066838+00'),
	('29bbe35c-9a7b-4a84-be38-662a7430cc79', 'b7131e5e-e961-4fd3-9b91-046bb1953a5b', 'b4ee1464-a318-4b60-bb8b-006ed705f0c1', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', 9435.00, NULL, '2026-01-19 06:09:25.066838+00'),
	('800fb776-eaf0-49d5-be09-299f7660a2fd', 'e6ca4f2a-231c-4033-9c17-901d3b84b7ed', 'a5547993-93ed-4e3e-93bd-d741ed98d8f3', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', 9521.28, NULL, '2026-01-19 08:16:26.86168+00'),
	('9fc9ce11-e10f-4a39-95ed-104dd518e762', 'e6ca4f2a-231c-4033-9c17-901d3b84b7ed', 'e4bce538-dd19-4a8c-aff0-922f891c7fea', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', 25390.08, NULL, '2026-01-19 08:16:26.86168+00'),
	('ec55df01-dab5-491d-86b0-ebc2102fba0d', 'e6ca4f2a-231c-4033-9c17-901d3b84b7ed', 'ee9051eb-6fa5-41b4-bf8e-21adbba14a23', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', 9521.28, NULL, '2026-01-19 08:16:26.86168+00'),
	('0ecbf1cd-c80b-46c6-9b77-f13c046b5c4d', 'e6ca4f2a-231c-4033-9c17-901d3b84b7ed', 'f5d3980b-3326-48b8-8fb4-27f5addf6748', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', 20632.32, NULL, '2026-01-19 08:16:26.86168+00'),
	('69abe177-da5b-4598-97ec-d9a16675842c', 'e6ca4f2a-231c-4033-9c17-901d3b84b7ed', '9b368e22-17b9-4901-a5bb-e8d24c1cd417', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', 5786.40, NULL, '2026-01-19 08:16:26.86168+00'),
	('222d1e5f-fb42-4e1c-8b61-442c26e4f64f', 'e6ca4f2a-231c-4033-9c17-901d3b84b7ed', '0cfa526f-326f-40f3-83d8-b455748fb653', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', 9258.60, NULL, '2026-01-19 08:16:26.86168+00'),
	('d42a0e16-a436-4331-9438-3c9f6c3db242', 'e6ca4f2a-231c-4033-9c17-901d3b84b7ed', 'b4ee1464-a318-4b60-bb8b-006ed705f0c1', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', 9258.60, NULL, '2026-01-19 08:16:26.86168+00'),
	('198a8ccd-9339-433a-8181-2037a8e5b195', '949695db-7393-4867-87a9-cf8fde6e647e', 'a5547993-93ed-4e3e-93bd-d741ed98d8f3', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', 9429.12, NULL, '2026-01-19 08:28:04.530996+00'),
	('175c2f0c-82be-4723-a7ed-fd92b959af99', '949695db-7393-4867-87a9-cf8fde6e647e', 'e4bce538-dd19-4a8c-aff0-922f891c7fea', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', 25159.68, NULL, '2026-01-19 08:28:04.530996+00'),
	('f7e26c1e-c6da-4ee7-9537-3275374148a6', '949695db-7393-4867-87a9-cf8fde6e647e', 'ee9051eb-6fa5-41b4-bf8e-21adbba14a23', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', 9429.12, NULL, '2026-01-19 08:28:04.530996+00'),
	('8285493f-d713-44c9-86e3-1ac51d3f998e', '949695db-7393-4867-87a9-cf8fde6e647e', 'f5d3980b-3326-48b8-8fb4-27f5addf6748', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', 20436.48, NULL, '2026-01-19 08:28:04.530996+00'),
	('183d0cdd-1fbe-4844-bd6c-f214e9cfc99f', '949695db-7393-4867-87a9-cf8fde6e647e', '9b368e22-17b9-4901-a5bb-e8d24c1cd417', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', 5732.40, NULL, '2026-01-19 08:28:04.530996+00'),
	('b5e6488a-342f-4a01-a361-57f4a3825ffe', '949695db-7393-4867-87a9-cf8fde6e647e', '0cfa526f-326f-40f3-83d8-b455748fb653', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', 9172.80, NULL, '2026-01-19 08:28:04.530996+00'),
	('97557c13-db6c-47a3-8c1b-ff890b99624c', '949695db-7393-4867-87a9-cf8fde6e647e', 'b4ee1464-a318-4b60-bb8b-006ed705f0c1', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', 9172.80, NULL, '2026-01-19 08:28:04.530996+00'),
	('86598fc9-69bf-4056-9469-ffdc06293558', 'f316b6b2-edc6-4a03-add6-0ee035409c65', '0cfa526f-326f-40f3-83d8-b455748fb653', '844630ab-7125-4b0f-b5f1-1d7c1826fe67', NULL, NULL, '2026-02-02 06:05:02.48329+00'),
	('a0e582d9-b0bc-4ca4-b80d-a43e659e4d29', 'f316b6b2-edc6-4a03-add6-0ee035409c65', 'b4ee1464-a318-4b60-bb8b-006ed705f0c1', '844630ab-7125-4b0f-b5f1-1d7c1826fe67', NULL, NULL, '2026-02-02 06:05:02.48329+00'),
	('829e3841-9ce2-4798-b591-2c36c0671a83', 'f316b6b2-edc6-4a03-add6-0ee035409c65', '9b368e22-17b9-4901-a5bb-e8d24c1cd417', '844630ab-7125-4b0f-b5f1-1d7c1826fe67', NULL, NULL, '2026-02-02 06:05:02.48329+00'),
	('efaf6e4b-3181-4b15-b942-7a8829a508e2', 'f316b6b2-edc6-4a03-add6-0ee035409c65', 'ee9051eb-6fa5-41b4-bf8e-21adbba14a23', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', NULL, NULL, '2026-02-02 06:05:02.48329+00'),
	('4d63d060-2951-4eb0-b436-672a2177c3e9', 'f316b6b2-edc6-4a03-add6-0ee035409c65', 'a5547993-93ed-4e3e-93bd-d741ed98d8f3', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', NULL, NULL, '2026-02-02 06:05:02.48329+00'),
	('1abec88a-9d48-4d2a-84d5-ca5ab0e69fe6', 'f316b6b2-edc6-4a03-add6-0ee035409c65', 'f5d3980b-3326-48b8-8fb4-27f5addf6748', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', NULL, NULL, '2026-02-02 06:05:02.48329+00'),
	('06e8c9b4-c4b6-41e1-bdf2-afee35380bab', 'f316b6b2-edc6-4a03-add6-0ee035409c65', 'e4bce538-dd19-4a8c-aff0-922f891c7fea', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', NULL, NULL, '2026-02-02 06:05:02.48329+00'),
	('cbeb9a5e-7f26-43a0-a2e1-3e200e038fc8', '85dd350e-2cc9-49cf-9e5b-e8ee124c6fa0', 'f07768b9-194d-485c-92ee-d41e4437488f', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', NULL, NULL, '2026-02-03 07:43:50.147801+00'),
	('3511ba60-f456-4598-a28c-83c679ea110b', '949695db-7393-4867-87a9-cf8fde6e647e', 'f07768b9-194d-485c-92ee-d41e4437488f', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2026-02-03 07:55:19.661661+00'),
	('42752e78-32b6-49af-8392-de8d2819dc58', '949695db-7393-4867-87a9-cf8fde6e647e', '9d988a1b-165e-4752-9ee4-9b8165ec9c6d', '41fd7812-9729-4a40-803b-61d53593d5c6', NULL, NULL, '2026-02-03 09:46:41.520675+00'),
	('eb525795-aa38-4374-aadf-f3ee69df5806', '85dd350e-2cc9-49cf-9e5b-e8ee124c6fa0', 'c31aa63f-1318-41ea-b3b7-b6322328fceb', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', 4750.00, NULL, '2026-02-06 12:19:29.00442+00'),
	('8097fdb5-2a5f-4f8b-a9d2-6f42904b3a51', '85dd350e-2cc9-49cf-9e5b-e8ee124c6fa0', 'ebe67a37-4163-4230-8693-30522adc8f7d', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', 7252.80, NULL, '2026-02-06 12:19:29.00442+00'),
	('4147e527-3a1a-4380-8b27-f8bcb54bd335', '85dd350e-2cc9-49cf-9e5b-e8ee124c6fa0', '8af0c1c9-14e6-4151-a6b5-33a7596d447c', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', 10600.56, NULL, '2026-02-06 12:19:29.00442+00');


--
-- Data for Name: price_list_item_levels; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO "public"."price_list_item_levels" ("id", "price_list_item_id", "customer_level", "landed_price", "margin_percent", "created_at") VALUES
	('d62eef9c-0039-440d-8973-cc4ed4224fdb', 'c1556cbc-4ecc-4919-81f3-d162c37750cf', 'cf', 111.88, NULL, '2025-12-27 11:03:28.468949+00'),
	('30462fd0-15a9-4537-824f-7c4bfa4b9c1e', '4225e7c1-51cd-4f3d-9f03-3bfd8ff8def1', 'cf', 111.88, NULL, '2025-12-29 09:00:07.856945+00'),
	('c3f521e3-046f-4766-ad5d-83877263bef0', 'ef5a2cdd-c492-40be-90dd-eb19de11ae09', 'cf', 111.88, NULL, '2025-12-29 09:00:07.856945+00'),
	('b07fe0ab-7ec5-45cd-bbb8-5b472b36dcb5', '8319c1b4-4d29-445f-a73a-37dc9d45a648', 'cf', 111.88, NULL, '2025-12-29 09:00:07.856945+00'),
	('d01621c5-08e2-40fb-a8a4-0690d97e64df', '3c79c65a-a4f5-42f3-9cdf-d95bdcd100fc', 'cf', 111.88, NULL, '2025-12-29 09:00:07.856945+00'),
	('5d7ad8ec-fd83-4155-b361-89794516cf19', '6ba921dd-dd0c-4535-8184-752f5952357f', 'cf', 111.88, NULL, '2025-12-29 09:00:07.856945+00'),
	('ed19ad9f-971b-4d7c-9777-7a04bbc037ec', '1a9a6c5f-b634-447a-a31f-127fa57b3b68', 'cf', 111.88, NULL, '2025-12-29 09:00:07.856945+00'),
	('41e72c53-3c8b-4e4a-bc32-ff814503fb5c', '2cae9ddd-679f-4543-98f8-bf034515f308', 'cf', 118, NULL, '2025-12-29 09:00:07.856945+00'),
	('d9982c40-cb2c-46d6-9132-37cd2674465e', 'fa2c87a4-bd80-43e8-9d34-c96c1a355885', 'cf', 118, NULL, '2025-12-29 09:00:07.856945+00'),
	('d3cbae71-a866-48a8-ac70-e6b85b366a99', 'cf588170-0190-492d-98e5-952ac78d9e8f', 'cf', 118, NULL, '2025-12-29 09:00:07.856945+00'),
	('8a67ac17-1333-4658-882b-e1043fae3940', '614a5d05-85a4-417c-87dc-9a3463d686d7', 'cf', 114.65, NULL, '2025-12-29 09:00:07.856945+00'),
	('75078e38-b8a2-4800-9463-1ec003336d2c', 'ab9676b5-fdac-4989-92fa-fb01ef0816a5', 'cf', 165.11, NULL, '2025-12-29 09:00:07.856945+00'),
	('c5cedb5e-ac76-4bcf-937b-f14ef5157065', '320590ac-6a1b-4b39-95af-d7c93e162738', 'cf', 272.76, NULL, '2025-12-29 09:00:07.856945+00'),
	('ad457f4c-a334-4971-bd7d-6b77d736cd88', 'a7195cbd-ecb4-4daf-a8b8-f619e216c4f1', 'cf', 286.63, NULL, '2025-12-29 09:00:07.856945+00'),
	('5c938f93-3faa-4c09-bc6d-4c6b71b1c309', 'ac030adf-0f33-438a-b7c2-ef1b26bbb6cd', 'cf', 55.47, NULL, '2025-12-29 09:00:07.856945+00'),
	('9526f795-4eb3-4a57-a494-ccda1df2f840', 'b2bc61f3-2637-4238-b804-18d0809e9405', 'cf', 119.04, NULL, '2025-12-29 09:00:07.856945+00'),
	('5cc242a4-96b2-4501-9a00-4a5bbf17ba50', 'aa4f51b4-fa94-438e-a462-89c95fcb43f5', 'cf', 119.04, NULL, '2025-12-29 09:00:07.856945+00'),
	('c77fd676-19a7-4ddf-8618-e21f9a1c0622', '90f56342-ac50-45e7-987a-6969cc77a106', 'cf', 300.2, NULL, '2025-12-29 09:00:07.856945+00'),
	('3e045173-0ac2-402c-8e68-3a2828584e4f', 'f0fb9d72-bc21-4f25-9b98-b1e21fb3c696', 'cf', 167.31, NULL, '2025-12-29 09:00:07.856945+00'),
	('4631653b-1e58-4627-91d7-8ea304198ba4', '969ebfe0-6660-4e3f-a930-5b6203257595', 'cf', 167.31, NULL, '2025-12-29 09:00:07.856945+00'),
	('1ab52022-d1ef-4b44-8416-7a5182d8d1dc', 'f4578cc2-157c-4267-965e-b1b1082612b1', 'cf', 167.31, NULL, '2025-12-29 09:00:07.856945+00'),
	('614f46fb-2421-4fbd-85ca-d3aca2160e13', 'f161c6cb-c0b5-4fa1-a06f-79942c813307', 'cf', 167.31, NULL, '2025-12-29 09:00:07.856945+00'),
	('e5804fc2-d0c4-4669-b8b4-5813129c3487', 'a3b267eb-9740-42ac-bbfb-80a2da61078c', 'cf', 112.07, NULL, '2025-12-29 09:00:07.856945+00'),
	('81fb4e04-892e-4650-bcf4-65e7ff11e2ee', 'b157a614-c48f-4467-a177-adb1f7a4a9a3', 'cf', 112.07, NULL, '2025-12-29 09:00:07.856945+00'),
	('b1786c25-57c5-459d-8866-21ba54e02632', 'c1556cbc-4ecc-4919-81f3-d162c37750cf', 'ss', 115.24, NULL, '2025-12-27 11:03:28.468949+00'),
	('efa2feff-c82b-48c7-bd6c-eac6666dc381', '4225e7c1-51cd-4f3d-9f03-3bfd8ff8def1', 'ss', 115.24, NULL, '2025-12-29 09:00:07.856945+00'),
	('094c52fc-d9f9-4dbd-9667-993223a554c5', 'ef5a2cdd-c492-40be-90dd-eb19de11ae09', 'ss', 115.24, NULL, '2025-12-29 09:00:07.856945+00'),
	('70bff516-b90c-4a87-863e-4fae086fbb97', '8319c1b4-4d29-445f-a73a-37dc9d45a648', 'ss', 115.24, NULL, '2025-12-29 09:00:07.856945+00'),
	('f7c9833a-f0d2-47c1-9122-e09c1655b751', '3c79c65a-a4f5-42f3-9cdf-d95bdcd100fc', 'ss', 115.24, NULL, '2025-12-29 09:00:07.856945+00'),
	('2330b5ab-3de4-405e-83d4-8a9f63852229', '6ba921dd-dd0c-4535-8184-752f5952357f', 'ss', 115.24, NULL, '2025-12-29 09:00:07.856945+00'),
	('6aab79d6-7587-406e-8b81-82eb4d0fe28c', '1a9a6c5f-b634-447a-a31f-127fa57b3b68', 'ss', 115.24, NULL, '2025-12-29 09:00:07.856945+00'),
	('e85ec647-e598-4800-98cb-3cee16b88cc5', '2cae9ddd-679f-4543-98f8-bf034515f308', 'ss', 121.54, NULL, '2025-12-29 09:00:07.856945+00'),
	('2e8dcc5a-d0ed-444a-b4b2-b1517bbd2db6', 'fa2c87a4-bd80-43e8-9d34-c96c1a355885', 'ss', 121.54, NULL, '2025-12-29 09:00:07.856945+00'),
	('bc44d29d-e9c2-49f1-b3f4-107d75c00773', 'cf588170-0190-492d-98e5-952ac78d9e8f', 'ss', 121.54, NULL, '2025-12-29 09:00:07.856945+00'),
	('7a0dacf6-53d4-4f63-9f9c-2ab7f05704e1', '614a5d05-85a4-417c-87dc-9a3463d686d7', 'ss', 118.09, NULL, '2025-12-29 09:00:07.856945+00'),
	('1344daae-0d4d-45c6-97e8-3eb467a82db1', 'ab9676b5-fdac-4989-92fa-fb01ef0816a5', 'ss', 170.06, NULL, '2025-12-29 09:00:07.856945+00'),
	('a4fc4272-f17e-4a8d-aa27-06b5e48873c6', '320590ac-6a1b-4b39-95af-d7c93e162738', 'ss', 280.94, NULL, '2025-12-29 09:00:07.856945+00'),
	('2e574d73-f2d4-4f5a-b42f-bc13306573a7', 'a7195cbd-ecb4-4daf-a8b8-f619e216c4f1', 'ss', 295.23, NULL, '2025-12-29 09:00:07.856945+00'),
	('a947e0d4-9a68-40db-b167-cb59aa6a3c69', 'ac030adf-0f33-438a-b7c2-ef1b26bbb6cd', 'ss', 57.13, NULL, '2025-12-29 09:00:07.856945+00'),
	('f26f9283-68a5-44f9-bd12-e97aa4fd1874', 'b2bc61f3-2637-4238-b804-18d0809e9405', 'ss', 122.61, NULL, '2025-12-29 09:00:07.856945+00'),
	('5c529e96-2aae-455c-a904-013b85df4eb5', 'aa4f51b4-fa94-438e-a462-89c95fcb43f5', 'ss', 122.61, NULL, '2025-12-29 09:00:07.856945+00'),
	('ca8118b6-4751-44df-9c89-7af22da8a885', '90f56342-ac50-45e7-987a-6969cc77a106', 'ss', 309.21, NULL, '2025-12-29 09:00:07.856945+00'),
	('6e5b5175-9306-4fe2-9652-be70584416b1', 'f0fb9d72-bc21-4f25-9b98-b1e21fb3c696', 'ss', 172.33, NULL, '2025-12-29 09:00:07.856945+00'),
	('6b86ad99-cd2f-4a80-9c45-c1c85564ca73', '969ebfe0-6660-4e3f-a930-5b6203257595', 'ss', 172.33, NULL, '2025-12-29 09:00:07.856945+00'),
	('16cd0060-d9ed-4844-921d-a602160de427', 'f4578cc2-157c-4267-965e-b1b1082612b1', 'ss', 172.33, NULL, '2025-12-29 09:00:07.856945+00'),
	('37a9ff3f-892a-4bfa-82e1-0c8e250c5867', 'f161c6cb-c0b5-4fa1-a06f-79942c813307', 'ss', 172.33, NULL, '2025-12-29 09:00:07.856945+00'),
	('05824cc8-1d1d-4cf3-855c-113722da55e0', 'a3b267eb-9740-42ac-bbfb-80a2da61078c', 'ss', 115.43, NULL, '2025-12-29 09:00:07.856945+00'),
	('64ae538f-2372-436a-b73e-b06ec3fd2ee9', 'b157a614-c48f-4467-a177-adb1f7a4a9a3', 'ss', 115.43, NULL, '2025-12-29 09:00:07.856945+00'),
	('fa60431d-e05c-4c07-ba2f-c8fa07df9c31', 'c1556cbc-4ecc-4919-81f3-d162c37750cf', 'dbr', 121, NULL, '2025-12-27 11:03:28.468949+00'),
	('ee4b54c9-1bfb-4c36-b2d9-83d37347fb2b', '4225e7c1-51cd-4f3d-9f03-3bfd8ff8def1', 'dbr', 121, NULL, '2025-12-29 09:00:07.856945+00'),
	('ac63a966-a4d8-47aa-a32a-98da003153fd', 'ef5a2cdd-c492-40be-90dd-eb19de11ae09', 'dbr', 121, NULL, '2025-12-29 09:00:07.856945+00'),
	('02ff3d87-773a-4e91-8e9d-285be9d320ea', '8319c1b4-4d29-445f-a73a-37dc9d45a648', 'dbr', 121, NULL, '2025-12-29 09:00:07.856945+00'),
	('63fa1d64-b772-4219-b0e0-5caa82aa117b', '3c79c65a-a4f5-42f3-9cdf-d95bdcd100fc', 'dbr', 121, NULL, '2025-12-29 09:00:07.856945+00'),
	('aa90b38d-1852-4491-bf5c-d1b48f0cd96e', '6ba921dd-dd0c-4535-8184-752f5952357f', 'dbr', 121, NULL, '2025-12-29 09:00:07.856945+00'),
	('00c2d92c-a9ad-4e03-b88f-65cd9b97c28f', '1a9a6c5f-b634-447a-a31f-127fa57b3b68', 'dbr', 121, NULL, '2025-12-29 09:00:07.856945+00'),
	('57868935-d8d2-4be3-bd8e-202e41907e92', '2cae9ddd-679f-4543-98f8-bf034515f308', 'dbr', 127.62, NULL, '2025-12-29 09:00:07.856945+00'),
	('db11c8ed-2c5d-4381-8be8-45ab75fab37c', 'fa2c87a4-bd80-43e8-9d34-c96c1a355885', 'dbr', 127.62, NULL, '2025-12-29 09:00:07.856945+00'),
	('14941a45-94c6-4a8c-8727-07fb544e0459', 'cf588170-0190-492d-98e5-952ac78d9e8f', 'dbr', 127.62, NULL, '2025-12-29 09:00:07.856945+00'),
	('6d17470c-df69-4cb8-9a26-28f082f60454', '614a5d05-85a4-417c-87dc-9a3463d686d7', 'dbr', 123.99, NULL, '2025-12-29 09:00:07.856945+00'),
	('ba7b3835-5926-4e86-b41e-83ff90efc6ac', 'ab9676b5-fdac-4989-92fa-fb01ef0816a5', 'dbr', 178.57, NULL, '2025-12-29 09:00:07.856945+00'),
	('ffb992b0-2d32-48e5-b84a-88d4856e1dd9', '320590ac-6a1b-4b39-95af-d7c93e162738', 'dbr', 294.99, NULL, '2025-12-29 09:00:07.856945+00'),
	('34bcfbc0-4eff-462e-bc57-60aacb8860d1', 'a7195cbd-ecb4-4daf-a8b8-f619e216c4f1', 'dbr', 309.99, NULL, '2025-12-29 09:00:07.856945+00'),
	('e9fa14f6-42f0-467c-87bc-f910ea90bff0', 'ac030adf-0f33-438a-b7c2-ef1b26bbb6cd', 'dbr', 59.99, NULL, '2025-12-29 09:00:07.856945+00'),
	('fdc81275-5a52-4f2d-b813-f64a81a0b5ed', 'b2bc61f3-2637-4238-b804-18d0809e9405', 'dbr', 128.74, NULL, '2025-12-29 09:00:07.856945+00'),
	('28215586-2baf-47d3-b852-fdd7a0c87629', 'aa4f51b4-fa94-438e-a462-89c95fcb43f5', 'dbr', 128.74, NULL, '2025-12-29 09:00:07.856945+00'),
	('81a6a650-64d0-4e55-811d-141666857fe2', '90f56342-ac50-45e7-987a-6969cc77a106', 'dbr', 324.67, NULL, '2025-12-29 09:00:07.856945+00'),
	('00ddf013-8e63-4025-a862-b20e94d9cb91', 'f0fb9d72-bc21-4f25-9b98-b1e21fb3c696', 'dbr', 180.95, NULL, '2025-12-29 09:00:07.856945+00'),
	('8f9db7ac-5a8f-4e86-a3c5-0afea0fdc4dd', '969ebfe0-6660-4e3f-a930-5b6203257595', 'dbr', 180.95, NULL, '2025-12-29 09:00:07.856945+00'),
	('42637fe2-ba50-40fa-bb9b-1e70bc9d258e', 'f4578cc2-157c-4267-965e-b1b1082612b1', 'dbr', 180.95, NULL, '2025-12-29 09:00:07.856945+00'),
	('c4f4d942-f660-46a6-a8a0-e84d4d481764', 'f161c6cb-c0b5-4fa1-a06f-79942c813307', 'dbr', 180.95, NULL, '2025-12-29 09:00:07.856945+00'),
	('86a7033d-3d6f-4396-8f08-7dcb36f04fa5', 'a3b267eb-9740-42ac-bbfb-80a2da61078c', 'dbr', 121.2, NULL, '2025-12-29 09:00:07.856945+00'),
	('e1f75e48-23a8-4825-943b-125795f993db', 'b157a614-c48f-4467-a177-adb1f7a4a9a3', 'dbr', 121.2, NULL, '2025-12-29 09:00:07.856945+00'),
	('7f94d7d9-007d-4088-84a9-c1d5cb8c7653', 'c1556cbc-4ecc-4919-81f3-d162c37750cf', 'retailer', 135.52, NULL, '2025-12-27 11:03:28.468949+00'),
	('ae0ba66d-3066-4fe0-8877-94ececc839f3', '4225e7c1-51cd-4f3d-9f03-3bfd8ff8def1', 'retailer', 135.52, NULL, '2025-12-29 09:00:07.856945+00'),
	('ea909c65-956b-40e5-b44e-794b326f7778', 'ef5a2cdd-c492-40be-90dd-eb19de11ae09', 'retailer', 135.52, NULL, '2025-12-29 09:00:07.856945+00'),
	('476c0ae9-0946-42ba-a2ff-ca7f7e1ba67a', '8319c1b4-4d29-445f-a73a-37dc9d45a648', 'retailer', 135.52, NULL, '2025-12-29 09:00:07.856945+00'),
	('338421ed-c165-4297-b786-bfdf85e4eca4', '3c79c65a-a4f5-42f3-9cdf-d95bdcd100fc', 'retailer', 135.52, NULL, '2025-12-29 09:00:07.856945+00'),
	('33af0e59-2ef7-4c16-8f9b-010909581c5e', '6ba921dd-dd0c-4535-8184-752f5952357f', 'retailer', 135.52, NULL, '2025-12-29 09:00:07.856945+00'),
	('201db416-078c-4369-8b75-b7f59c34ec80', '1a9a6c5f-b634-447a-a31f-127fa57b3b68', 'retailer', 135.52, NULL, '2025-12-29 09:00:07.856945+00'),
	('3d710e49-b6ef-4c54-aabc-5519c32e9c14', '2cae9ddd-679f-4543-98f8-bf034515f308', 'retailer', 142.93, NULL, '2025-12-29 09:00:07.856945+00'),
	('977f3fd9-2b73-4520-bfd6-970a0d8b72da', 'fa2c87a4-bd80-43e8-9d34-c96c1a355885', 'retailer', 142.93, NULL, '2025-12-29 09:00:07.856945+00'),
	('6d92bf5b-bd73-40fc-bce4-0178fa3ca154', 'cf588170-0190-492d-98e5-952ac78d9e8f', 'retailer', 142.93, NULL, '2025-12-29 09:00:07.856945+00'),
	('fade6928-d2c3-46e0-ba0a-fa8e11c5a279', '614a5d05-85a4-417c-87dc-9a3463d686d7', 'retailer', 138.87, NULL, '2025-12-29 09:00:07.856945+00'),
	('313f6fbb-5425-44ff-be6a-897e82d16c58', 'ab9676b5-fdac-4989-92fa-fb01ef0816a5', 'retailer', 200, NULL, '2025-12-29 09:00:07.856945+00'),
	('1a1c2f86-f2a1-46ca-94ac-d1456a0998d5', '320590ac-6a1b-4b39-95af-d7c93e162738', 'retailer', 330.39, NULL, '2025-12-29 09:00:07.856945+00'),
	('29da5d0e-ad51-4338-a3d8-f445c599c14b', 'a7195cbd-ecb4-4daf-a8b8-f619e216c4f1', 'retailer', 347.19, NULL, '2025-12-29 09:00:07.856945+00'),
	('62c76ecd-d5b8-4009-b628-8534202af1ff', 'ac030adf-0f33-438a-b7c2-ef1b26bbb6cd', 'retailer', 67.19, NULL, '2025-12-29 09:00:07.856945+00'),
	('62b8a847-20f2-407f-9d2d-6b5f15d1c792', 'b2bc61f3-2637-4238-b804-18d0809e9405', 'retailer', 144.19, NULL, '2025-12-29 09:00:07.856945+00'),
	('429df519-733b-4299-b201-f825e9419afc', 'aa4f51b4-fa94-438e-a462-89c95fcb43f5', 'retailer', 144.19, NULL, '2025-12-29 09:00:07.856945+00'),
	('b4910319-51b1-47ef-a34f-e294ee8bd368', '90f56342-ac50-45e7-987a-6969cc77a106', 'retailer', 363.63, NULL, '2025-12-29 09:00:07.856945+00'),
	('6be68ed2-1223-4b66-b4af-3bbabd79880d', 'f0fb9d72-bc21-4f25-9b98-b1e21fb3c696', 'retailer', 202.66, NULL, '2025-12-29 09:00:07.856945+00'),
	('7d0d123a-b535-402d-b9fb-b439a9d5d486', '969ebfe0-6660-4e3f-a930-5b6203257595', 'retailer', 202.66, NULL, '2025-12-29 09:00:07.856945+00'),
	('3c191f34-574b-48fe-ad82-9abdc7d451d8', 'f4578cc2-157c-4267-965e-b1b1082612b1', 'retailer', 202.66, NULL, '2025-12-29 09:00:07.856945+00'),
	('34dd3f43-ff03-446a-8a8f-a31e6f33d05d', 'f161c6cb-c0b5-4fa1-a06f-79942c813307', 'retailer', 202.66, NULL, '2025-12-29 09:00:07.856945+00'),
	('b6abd704-f3fe-426f-88a5-4ec59c7f8440', 'a3b267eb-9740-42ac-bbfb-80a2da61078c', 'retailer', 135.74, NULL, '2025-12-29 09:00:07.856945+00'),
	('4b42e976-dd68-4bc5-ba18-0d229da8bade', 'b157a614-c48f-4467-a177-adb1f7a4a9a3', 'retailer', 135.74, NULL, '2025-12-29 09:00:07.856945+00'),
	('dfd18c05-945e-4bf7-92da-019eb8212447', '9fbd7f16-9e85-4b99-8049-5ba32396bcc9', 'cf', 110.6, NULL, '2025-12-31 06:28:25.029478+00'),
	('62846795-a54c-4618-b429-f0e46f743271', '6e6e8609-2c9b-4d8a-9c2e-8fd0299e67b5', 'cf', 110.6, NULL, '2025-12-31 06:28:25.029478+00'),
	('92f4b7c2-7384-402b-a5a7-5aa96f7c0898', 'f398824d-f5ed-4747-93e4-80db6fbdbe64', 'cf', 110.6, NULL, '2025-12-31 06:28:25.029478+00'),
	('afa92ac4-b347-4788-9ab3-2dbd0fb6b4c7', '09230193-0f37-40ef-a29d-2ec5328c6261', 'cf', 110.6, NULL, '2025-12-31 06:28:25.029478+00'),
	('652baee0-1030-4d2d-85e1-5214e32765aa', 'b8940047-373a-4f6b-ab8d-4ff2c60c8449', 'cf', 110.6, NULL, '2025-12-31 06:28:25.029478+00'),
	('a8ce2ea9-80a2-410b-9610-4cfac43b47fb', '191f65bb-7732-4e98-8d07-c0c38c8d9d6f', 'cf', 110.6, NULL, '2025-12-31 06:28:25.029478+00'),
	('aad10c45-a0f8-4be7-b0a4-ed2d59282369', '868d586e-513a-4e7f-88d4-5ba288230515', 'cf', 110.6, NULL, '2025-12-31 06:28:25.029478+00'),
	('f65c1a29-a4b4-4e31-b4e8-59678fec2c54', '7284ceb3-62be-4dac-9910-6981358d7e36', 'cf', 115.79, NULL, '2025-12-31 06:28:25.029478+00'),
	('65959643-d6ab-4e1e-bae8-87b45aa29040', 'e05e4df4-056f-485f-a633-be06124de8d8', 'cf', 115.79, NULL, '2025-12-31 06:28:25.029478+00'),
	('c3a3dc91-7ed7-48b6-b224-9e1cfbe5876f', 'be380c2c-6f8d-41bd-90d0-eba89deced19', 'cf', 115.79, NULL, '2025-12-31 06:28:25.029478+00'),
	('b2769f67-68e5-4762-9005-be5921c94871', '9b78dc94-8a3b-4fa7-ad6a-c4423aacace9', 'cf', 113.2, NULL, '2025-12-31 06:28:25.029478+00'),
	('31d3f420-3369-47b4-bcca-17337e9f36db', '5bbd8a24-a4be-44f3-a870-5c4993b2cc22', 'cf', 162.02, NULL, '2025-12-31 06:28:25.029478+00'),
	('f6987e49-cf0d-4d28-b64b-d31f7ff4417d', 'ca9b9806-341d-40c4-bd3f-77832777bdf8', 'cf', 267.88, NULL, '2025-12-31 06:28:25.029478+00'),
	('f1b60b8b-ca21-4711-add7-ab83b6b51370', '899471a2-4f2d-4f01-8a50-a9ca633e6513', 'cf', 280.84, NULL, '2025-12-31 06:28:25.029478+00'),
	('e0c0ecfa-3408-4072-aa79-4b643381fc6a', '270ac2ed-8432-4d6f-8687-f879f101199c', 'cf', 54.43, NULL, '2025-12-31 06:28:25.029478+00'),
	('a7732963-25c3-4ac3-956e-686072039fc6', '2684d84b-e7dc-43ae-9bba-39a05c72611c', 'cf', 117.52, NULL, '2025-12-31 06:28:25.029478+00'),
	('a4021712-6e7d-4dd8-9906-27e3ea438970', 'ac00222a-de05-487a-ad3a-d62e94374b44', 'cf', 117.52, NULL, '2025-12-31 06:28:25.029478+00'),
	('e6ca9bd1-f2e0-4ba8-a4e9-5ddeb0836d07', 'a13282b8-754c-4552-960f-7e3c5e9d7aeb', 'cf', 294.59, NULL, '2025-12-31 06:28:25.029478+00'),
	('920db4fd-f337-4ade-a825-8bf59667ee57', '7afd2a3d-5530-4d8a-a125-591246be8c90', 'cf', 164.18, NULL, '2025-12-31 06:28:25.029478+00'),
	('ec9c59bf-1bf8-49fd-87f2-ddcfaa0eb908', 'f54a9b84-31c9-41a5-93f8-0f9e0bf6f453', 'cf', 164.18, NULL, '2025-12-31 06:28:25.029478+00'),
	('7771cde0-de8f-47bf-aa0d-e59bb217d2a8', 'c2a21137-d237-4d9c-91c3-2281ccdcb029', 'cf', 164.18, NULL, '2025-12-31 06:28:25.029478+00'),
	('ae9c6db6-8f83-4e7f-8408-0b5292a73652', 'ebb87e5d-3478-46c8-9d22-d1d650f704bc', 'cf', 164.18, NULL, '2025-12-31 06:28:25.029478+00'),
	('cce84680-be20-4774-802c-305c0215770a', '83989ec7-84ca-4d69-8cbd-85e632a41d92', 'cf', 109.74, NULL, '2025-12-31 06:28:25.029478+00'),
	('96d81809-d57a-402e-8462-f533f02409f1', '6123c2a6-68ba-4685-a10f-121496db338f', 'cf', 109.74, NULL, '2025-12-31 06:28:25.029478+00'),
	('6df16bc2-25f6-404f-9cb5-49d301c67c9c', '9fbd7f16-9e85-4b99-8049-5ba32396bcc9', 'ss', 113.92, NULL, '2025-12-31 06:28:25.029478+00'),
	('8e0211b6-4c8c-4ef7-9568-cc716d65caf5', '6e6e8609-2c9b-4d8a-9c2e-8fd0299e67b5', 'ss', 113.92, NULL, '2025-12-31 06:28:25.029478+00'),
	('be60cfaa-4521-41ff-aa6a-c05d572d2785', 'f398824d-f5ed-4747-93e4-80db6fbdbe64', 'ss', 113.92, NULL, '2025-12-31 06:28:25.029478+00'),
	('83840012-87d0-41d0-8836-8d8456a321de', '09230193-0f37-40ef-a29d-2ec5328c6261', 'ss', 113.92, NULL, '2025-12-31 06:28:25.029478+00'),
	('48e7a1f9-f886-477f-85aa-6ebc87f81407', 'b8940047-373a-4f6b-ab8d-4ff2c60c8449', 'ss', 113.92, NULL, '2025-12-31 06:28:25.029478+00'),
	('8faad154-0579-46a6-a41a-233a9cb42968', '191f65bb-7732-4e98-8d07-c0c38c8d9d6f', 'ss', 113.92, NULL, '2025-12-31 06:28:25.029478+00'),
	('036ac550-7d6b-40af-93f1-ee5e98ad48ea', '868d586e-513a-4e7f-88d4-5ba288230515', 'ss', 113.92, NULL, '2025-12-31 06:28:25.029478+00'),
	('bd9ead36-87f3-4ea0-ad3c-20b44d708684', '7284ceb3-62be-4dac-9910-6981358d7e36', 'ss', 119.26, NULL, '2025-12-31 06:28:25.029478+00'),
	('48ea315e-9f28-4049-b7e4-52fd6f5318a0', 'e05e4df4-056f-485f-a633-be06124de8d8', 'ss', 119.26, NULL, '2025-12-31 06:28:25.029478+00'),
	('deaceede-5ce7-4598-b685-297d84840728', 'be380c2c-6f8d-41bd-90d0-eba89deced19', 'ss', 119.26, NULL, '2025-12-31 06:28:25.029478+00'),
	('a8aa9213-b7d3-422a-9e58-525c98242160', '9b78dc94-8a3b-4fa7-ad6a-c4423aacace9', 'ss', 116.6, NULL, '2025-12-31 06:28:25.029478+00'),
	('e19aa005-dab9-4adf-b671-b866c11e2199', '5bbd8a24-a4be-44f3-a870-5c4993b2cc22', 'ss', 166.88, NULL, '2025-12-31 06:28:25.029478+00'),
	('dbf57ac1-a78c-412d-a666-25893968be0b', 'ca9b9806-341d-40c4-bd3f-77832777bdf8', 'ss', 275.92, NULL, '2025-12-31 06:28:25.029478+00'),
	('88a97f16-8a1b-4d27-a781-4ac881f87ce1', '899471a2-4f2d-4f01-8a50-a9ca633e6513', 'ss', 289.27, NULL, '2025-12-31 06:28:25.029478+00'),
	('84bd4f35-fa59-4bec-a1d8-00853e243255', '270ac2ed-8432-4d6f-8687-f879f101199c', 'ss', 56.06, NULL, '2025-12-31 06:28:25.029478+00'),
	('23ba9664-1847-41e2-8739-2c14353f012d', '2684d84b-e7dc-43ae-9bba-39a05c72611c', 'ss', 121.05, NULL, '2025-12-31 06:28:25.029478+00'),
	('158dc3dc-a7c3-431c-bb72-908da5b9f1c2', 'ac00222a-de05-487a-ad3a-d62e94374b44', 'ss', 121.05, NULL, '2025-12-31 06:28:25.029478+00'),
	('753ecf9a-5216-4278-bdb1-6974e67aebc6', 'a13282b8-754c-4552-960f-7e3c5e9d7aeb', 'ss', 303.43, NULL, '2025-12-31 06:28:25.029478+00'),
	('ccde2b77-d94a-43f7-9eac-56f9ffb81599', '7afd2a3d-5530-4d8a-a125-591246be8c90', 'ss', 169.11, NULL, '2025-12-31 06:28:25.029478+00'),
	('26014504-1c22-4b94-92de-b4edde6a2213', 'f54a9b84-31c9-41a5-93f8-0f9e0bf6f453', 'ss', 169.11, NULL, '2025-12-31 06:28:25.029478+00'),
	('76d2a22c-4b9e-45c6-b0b6-e6537fabe04e', 'c2a21137-d237-4d9c-91c3-2281ccdcb029', 'ss', 169.11, NULL, '2025-12-31 06:28:25.029478+00'),
	('de06675e-02dc-41af-97c1-d110ca2e1a1c', 'ebb87e5d-3478-46c8-9d22-d1d650f704bc', 'ss', 169.11, NULL, '2025-12-31 06:28:25.029478+00'),
	('f5394d75-d1d7-4cfe-b083-1ab39824cb70', '83989ec7-84ca-4d69-8cbd-85e632a41d92', 'ss', 113.03, NULL, '2025-12-31 06:28:25.029478+00'),
	('a513f801-85a2-407c-8764-3359569c2ba5', '6123c2a6-68ba-4685-a10f-121496db338f', 'ss', 113.03, NULL, '2025-12-31 06:28:25.029478+00'),
	('649c8e61-471a-4bad-b9aa-2f5e10d6387d', '9fbd7f16-9e85-4b99-8049-5ba32396bcc9', 'dbr', 121.89, NULL, '2025-12-31 06:28:25.029478+00'),
	('8f37aa77-0c73-4ee4-ad67-4d3abb7628f9', '6e6e8609-2c9b-4d8a-9c2e-8fd0299e67b5', 'dbr', 121.89, NULL, '2025-12-31 06:28:25.029478+00'),
	('438ffbbf-2b2f-47ff-b21c-7bb1ff617d69', 'f398824d-f5ed-4747-93e4-80db6fbdbe64', 'dbr', 121.89, NULL, '2025-12-31 06:28:25.029478+00'),
	('4b13caa4-8e79-4faa-b2aa-90b7c8d94f1a', '09230193-0f37-40ef-a29d-2ec5328c6261', 'dbr', 121.89, NULL, '2025-12-31 06:28:25.029478+00'),
	('5170dd32-5c86-46ac-bf4e-3c02a5c5ac76', 'b8940047-373a-4f6b-ab8d-4ff2c60c8449', 'dbr', 121.89, NULL, '2025-12-31 06:28:25.029478+00'),
	('1672dee8-d8b5-44fe-bea2-a56c2e4a5b2c', '191f65bb-7732-4e98-8d07-c0c38c8d9d6f', 'dbr', 121.89, NULL, '2025-12-31 06:28:25.029478+00'),
	('7736301f-f18b-475a-879f-d23ccd6f3bcd', '868d586e-513a-4e7f-88d4-5ba288230515', 'dbr', 121.89, NULL, '2025-12-31 06:28:25.029478+00'),
	('3b271595-9580-48b5-af27-e07a502b7588', '7284ceb3-62be-4dac-9910-6981358d7e36', 'dbr', 127.61, NULL, '2025-12-31 06:28:25.029478+00'),
	('dc170fba-a2f5-491b-991d-059fab285646', 'e05e4df4-056f-485f-a633-be06124de8d8', 'dbr', 127.61, NULL, '2025-12-31 06:28:25.029478+00'),
	('28015083-b895-4808-8a9b-eea714db482c', 'be380c2c-6f8d-41bd-90d0-eba89deced19', 'dbr', 127.61, NULL, '2025-12-31 06:28:25.029478+00'),
	('4d7c6d0e-8f63-4c0b-85db-cebcb90bc8e5', '9b78dc94-8a3b-4fa7-ad6a-c4423aacace9', 'dbr', 124.76, NULL, '2025-12-31 06:28:25.029478+00'),
	('3b8ca9e3-d610-480e-a1cc-7b2e8704182e', '5bbd8a24-a4be-44f3-a870-5c4993b2cc22', 'dbr', 178.56, NULL, '2025-12-31 06:28:25.029478+00'),
	('30fe821c-fa3c-4089-ab5f-070ee95cd1f5', 'ca9b9806-341d-40c4-bd3f-77832777bdf8', 'dbr', 295.24, NULL, '2025-12-31 06:28:25.029478+00'),
	('28967e97-07a0-41fc-923d-cc3ba2d87d95', '899471a2-4f2d-4f01-8a50-a9ca633e6513', 'dbr', 309.52, NULL, '2025-12-31 06:28:25.029478+00'),
	('05475a7f-15bd-481c-a3d9-e08428070701', '270ac2ed-8432-4d6f-8687-f879f101199c', 'dbr', 59.99, NULL, '2025-12-31 06:28:25.029478+00'),
	('c5652aed-f248-492b-9ce4-2c6aa630fda8', '2684d84b-e7dc-43ae-9bba-39a05c72611c', 'dbr', 129.52, NULL, '2025-12-31 06:28:25.029478+00'),
	('ff07652a-ede7-40e3-b05a-d3148c6f4eac', 'ac00222a-de05-487a-ad3a-d62e94374b44', 'dbr', 129.52, NULL, '2025-12-31 06:28:25.029478+00'),
	('39398729-1d0b-4320-afd7-bba08e9edb7c', 'a13282b8-754c-4552-960f-7e3c5e9d7aeb', 'dbr', 324.67, NULL, '2025-12-31 06:28:25.029478+00'),
	('bc2b02e6-2028-4830-8514-c506eb5c58e2', '7afd2a3d-5530-4d8a-a125-591246be8c90', 'dbr', 180.95, NULL, '2025-12-31 06:28:25.029478+00'),
	('c11c4bee-2fe5-4499-b80b-93d23ead0592', 'f54a9b84-31c9-41a5-93f8-0f9e0bf6f453', 'dbr', 180.95, NULL, '2025-12-31 06:28:25.029478+00'),
	('996f3878-7967-476f-b1be-be7bdf8d2b55', 'c2a21137-d237-4d9c-91c3-2281ccdcb029', 'dbr', 180.95, NULL, '2025-12-31 06:28:25.029478+00'),
	('cd5c8d82-ff1f-4392-81da-390ce1c021c6', 'ebb87e5d-3478-46c8-9d22-d1d650f704bc', 'dbr', 180.95, NULL, '2025-12-31 06:28:25.029478+00'),
	('188a01e9-b826-43d7-b16b-3c14e9a9a0d6', '83989ec7-84ca-4d69-8cbd-85e632a41d92', 'dbr', 120.94, NULL, '2025-12-31 06:28:25.029478+00'),
	('90d2fc64-f82c-4408-8c6f-d7017a4a1bfb', '6123c2a6-68ba-4685-a10f-121496db338f', 'dbr', 120.94, NULL, '2025-12-31 06:28:25.029478+00'),
	('e98f22e5-3c74-42fb-b548-70ce6f446160', '9fbd7f16-9e85-4b99-8049-5ba32396bcc9', 'retailer', 136.51, NULL, '2025-12-31 06:28:25.029478+00'),
	('8225838a-318a-46d2-9edf-11add684513a', '6e6e8609-2c9b-4d8a-9c2e-8fd0299e67b5', 'retailer', 136.51, NULL, '2025-12-31 06:28:25.029478+00'),
	('11a64664-4369-4036-9bd1-fd96bc320853', 'f398824d-f5ed-4747-93e4-80db6fbdbe64', 'retailer', 136.51, NULL, '2025-12-31 06:28:25.029478+00'),
	('caf17295-c5cd-49eb-9d92-09a6404536a6', '09230193-0f37-40ef-a29d-2ec5328c6261', 'retailer', 136.51, NULL, '2025-12-31 06:28:25.029478+00'),
	('db0bcc4e-d254-4376-bbfb-025c00e76f42', 'b8940047-373a-4f6b-ab8d-4ff2c60c8449', 'retailer', 136.51, NULL, '2025-12-31 06:28:25.029478+00'),
	('ca478ad1-e36e-43cd-850c-ee41b2201808', '191f65bb-7732-4e98-8d07-c0c38c8d9d6f', 'retailer', 136.51, NULL, '2025-12-31 06:28:25.029478+00'),
	('22780fdf-7213-4faf-83a7-d47cc3d7349e', '868d586e-513a-4e7f-88d4-5ba288230515', 'retailer', 136.51, NULL, '2025-12-31 06:28:25.029478+00'),
	('6ef684aa-18bb-4cff-bca3-9d0e23de2b37', '7284ceb3-62be-4dac-9910-6981358d7e36', 'retailer', 142.92, NULL, '2025-12-31 06:28:25.029478+00'),
	('8f08d467-1729-4f4a-81fb-fe552d3e43ff', 'e05e4df4-056f-485f-a633-be06124de8d8', 'retailer', 142.92, NULL, '2025-12-31 06:28:25.029478+00'),
	('285fe9bc-ef62-40d8-9f1e-05bf2740a5e6', 'be380c2c-6f8d-41bd-90d0-eba89deced19', 'retailer', 142.92, NULL, '2025-12-31 06:28:25.029478+00'),
	('698cb32a-97f1-4cec-b107-23a8b74e7d5f', '9b78dc94-8a3b-4fa7-ad6a-c4423aacace9', 'retailer', 139.73, NULL, '2025-12-31 06:28:25.029478+00'),
	('4a919043-ede4-4725-8e7a-9ac950453b45', '5bbd8a24-a4be-44f3-a870-5c4993b2cc22', 'retailer', 200.99, NULL, '2025-12-31 06:28:25.029478+00'),
	('cf8cb06e-bed8-41ba-a406-7b8976c6abf4', 'ca9b9806-341d-40c4-bd3f-77832777bdf8', 'retailer', 330.67, NULL, '2025-12-31 06:28:25.029478+00'),
	('b7baa173-11be-49f6-8e16-87f3878945ef', '899471a2-4f2d-4f01-8a50-a9ca633e6513', 'retailer', 346.66, NULL, '2025-12-31 06:28:25.029478+00'),
	('c1976a6b-24de-4962-bbe9-f34f2f764852', '270ac2ed-8432-4d6f-8687-f879f101199c', 'retailer', 67.19, NULL, '2025-12-31 06:28:25.029478+00'),
	('b95f7ccc-ef15-4d00-8452-6a5ac78063b0', '2684d84b-e7dc-43ae-9bba-39a05c72611c', 'retailer', 145.06, NULL, '2025-12-31 06:28:25.029478+00'),
	('a1ae9556-68ec-467f-9446-d57899c5c878', 'ac00222a-de05-487a-ad3a-d62e94374b44', 'retailer', 145.06, NULL, '2025-12-31 06:28:25.029478+00'),
	('b726cb2b-c1cb-4880-b521-402040a7d493', 'a13282b8-754c-4552-960f-7e3c5e9d7aeb', 'retailer', 363.63, NULL, '2025-12-31 06:28:25.029478+00'),
	('648a7cb4-d01c-45df-8c3a-2b4fc6b559b5', '7afd2a3d-5530-4d8a-a125-591246be8c90', 'retailer', 202.66, NULL, '2025-12-31 06:28:25.029478+00'),
	('290ba4da-bb96-4e31-8c11-2a4c48eab3f7', 'f54a9b84-31c9-41a5-93f8-0f9e0bf6f453', 'retailer', 202.66, NULL, '2025-12-31 06:28:25.029478+00'),
	('ea136c8a-7fa5-4d29-a337-d264bd56c172', 'c2a21137-d237-4d9c-91c3-2281ccdcb029', 'retailer', 202.66, NULL, '2025-12-31 06:28:25.029478+00'),
	('4832e194-f294-4efe-bfdc-e04183b5bb13', 'ebb87e5d-3478-46c8-9d22-d1d650f704bc', 'retailer', 202.66, NULL, '2025-12-31 06:28:25.029478+00'),
	('9824175b-1bf6-4448-9a76-5b3188bfe753', '83989ec7-84ca-4d69-8cbd-85e632a41d92', 'retailer', 135.45, NULL, '2025-12-31 06:28:25.029478+00'),
	('c9ff588e-6376-4546-88b0-e694136b5d64', '6123c2a6-68ba-4685-a10f-121496db338f', 'retailer', 135.45, NULL, '2025-12-31 06:28:25.029478+00'),
	('da40760e-3f70-4b56-bf83-4722939bd2d0', '397e0ed2-9591-4558-8d09-d8c0ace30bcf', 'cf', 109.58, NULL, '2025-12-31 08:06:23.990003+00'),
	('b04af0b6-8300-4846-9806-378aca8a4f8a', '204b66e8-de3b-4322-80a5-28edad760cd9', 'cf', 109.58, NULL, '2025-12-31 08:06:23.990003+00'),
	('06d806ae-bff0-4c87-a0af-897bdc6806b2', '4b2b48bb-4af3-40e4-9784-5e6bd7d0f701', 'cf', 109.58, NULL, '2025-12-31 08:06:23.990003+00'),
	('8725dd95-7b6f-4327-93df-df32c2b80102', '31b8eb93-97b9-425f-85e4-d1396c500cba', 'cf', 109.58, NULL, '2025-12-31 08:06:23.990003+00'),
	('ba8971ce-744a-4d98-8f94-9e29be6a6663', '93b3cc8f-eeae-49cc-a87d-042942d9cc8c', 'cf', 109.58, NULL, '2025-12-31 08:06:23.990003+00'),
	('743dcb6e-a862-4ac8-8ae4-b22b2e5a06a1', 'c6f23d40-867d-4866-9656-868f337a920e', 'cf', 109.58, NULL, '2025-12-31 08:06:23.990003+00'),
	('b3d31acd-f6c0-41d2-887c-1e50f5082a77', '2daa23b1-a8d1-4eac-8078-615d3ab4e0eb', 'cf', 109.58, NULL, '2025-12-31 08:06:23.990003+00'),
	('27228cd1-1200-4508-901f-f42d82ef9bcc', 'b2085d8f-6742-44c8-8cf1-2b422089bcb6', 'cf', 114.28, NULL, '2025-12-31 08:06:23.990003+00'),
	('d609ec92-2c19-454d-8a6d-ac8a25d21ea9', '42c7282f-bc66-4a99-8c69-981b1f1e32ec', 'cf', 114.28, NULL, '2025-12-31 08:06:23.990003+00'),
	('5b309c68-b14f-41e2-b427-26b58fbe7ef1', 'e08dc431-e01e-4f2e-8480-3cad2bc1618d', 'cf', 114.28, NULL, '2025-12-31 08:06:23.990003+00'),
	('2bf3c8d1-0853-4278-a464-ec2be0eb8b5b', 'f59930ee-d59f-409a-bae9-24c562326b4b', 'cf', 112.15, NULL, '2025-12-31 08:06:23.990003+00'),
	('ac229bc6-81dc-4196-9479-8acddb95cc97', '2976055b-1568-4e5f-89ba-1818ef1bd15e', 'cf', 160.52, NULL, '2025-12-31 08:06:23.990003+00'),
	('8a6887ee-b799-4bbe-abaa-3a9f41df9d11', 'ad9a3df0-8a86-434b-8aca-ad0128291508', 'cf', 265.4, NULL, '2025-12-31 08:06:23.990003+00'),
	('e5a230ff-9884-4c98-8de2-1799cfe32391', '6d6a4d21-acec-4779-8a79-cf87fcc1934e', 'cf', 278.24, NULL, '2025-12-31 08:06:23.990003+00'),
	('3c9faa69-6f0b-495f-88d6-d98e7380c58e', 'fe163f60-bc12-4e78-ad22-d6401071bf00', 'cf', 53.93, NULL, '2025-12-31 08:06:23.990003+00'),
	('1f5a9da9-c4e0-4aad-bc4b-75f21057f812', '5b7dded8-d72c-49e0-bfe0-5e323fa39881', 'cf', 116.43, NULL, '2025-12-31 08:06:23.990003+00'),
	('381365a5-f44b-4866-82aa-3548d83b315c', '26e7425e-21ff-4b94-a63b-147f2b6f3d77', 'cf', 116.43, NULL, '2025-12-31 08:06:23.990003+00'),
	('d8645b67-06fc-46b5-b4e5-9a0d41884238', '0cff085f-d946-4ac6-be3d-ed270f1ac434', 'cf', 291.85, NULL, '2025-12-31 08:06:23.990003+00'),
	('de8f74dc-f5a5-4ca9-8bd0-1f60ce524c09', '3785bec8-abbf-4b84-8cfd-c59a54d1a2a3', 'cf', 162.85, NULL, '2025-12-31 08:06:23.990003+00'),
	('f76722c8-91b5-412e-a393-6449af29f0d7', 'e9470a76-f561-4d90-8af0-4d67ab4ba93a', 'cf', 162.85, NULL, '2025-12-31 08:06:23.990003+00'),
	('5ffe42e1-654b-4deb-ad4a-223ec8aa7ac4', 'da9773c4-d787-4c18-8ae7-d1096edcf15b', 'cf', 162.85, NULL, '2025-12-31 08:06:23.990003+00'),
	('12037d76-c6d3-4aa8-bc60-e42fd7bdab1b', 'c62c763d-99c3-45f4-8de4-62a7fbbe021e', 'cf', 162.85, NULL, '2025-12-31 08:06:23.990003+00'),
	('1839636c-51fb-4fa0-88b8-fcb226d1fcfe', 'aa29401c-d6c3-4801-a7c8-190e8c81d31a', 'cf', 108.09, NULL, '2025-12-31 08:06:23.990003+00'),
	('f5dc614a-3f0c-4b29-a3bf-33dd848734eb', '96678c1e-cbfd-4506-a606-0879b84c0020', 'cf', 108.09, NULL, '2025-12-31 08:06:23.990003+00'),
	('0fbfcd38-0f68-4a0c-90fe-5d13ce51fd88', '397e0ed2-9591-4558-8d09-d8c0ace30bcf', 'ss', 112.87, NULL, '2025-12-31 08:06:23.990003+00'),
	('cecb0740-ecc7-408f-944c-2fef411e138a', '204b66e8-de3b-4322-80a5-28edad760cd9', 'ss', 112.87, NULL, '2025-12-31 08:06:23.990003+00'),
	('b4ae9e36-d8a3-4550-9eb8-e437f9cae67d', '4b2b48bb-4af3-40e4-9784-5e6bd7d0f701', 'ss', 112.87, NULL, '2025-12-31 08:06:23.990003+00'),
	('25875baf-fe4f-4efa-aa86-992538f9424e', '31b8eb93-97b9-425f-85e4-d1396c500cba', 'ss', 112.87, NULL, '2025-12-31 08:06:23.990003+00'),
	('317b028c-b7d3-40c7-a6db-e2f18cb9a63f', '93b3cc8f-eeae-49cc-a87d-042942d9cc8c', 'ss', 112.87, NULL, '2025-12-31 08:06:23.990003+00'),
	('b3f7e74a-3c5d-4ff9-8a54-98e4776ff9d6', 'c6f23d40-867d-4866-9656-868f337a920e', 'ss', 112.87, NULL, '2025-12-31 08:06:23.990003+00'),
	('b7a280fc-1374-4d49-b5bb-27dff9a16057', '2daa23b1-a8d1-4eac-8078-615d3ab4e0eb', 'ss', 112.87, NULL, '2025-12-31 08:06:23.990003+00'),
	('43fbe3f9-09d9-4a1a-9bb7-1f5c910b65d0', 'b2085d8f-6742-44c8-8cf1-2b422089bcb6', 'ss', 117.71, NULL, '2025-12-31 08:06:23.990003+00'),
	('6f88a08d-89cb-4eb7-8770-3e8b63faae27', '42c7282f-bc66-4a99-8c69-981b1f1e32ec', 'ss', 117.71, NULL, '2025-12-31 08:06:23.990003+00'),
	('2eeb2b81-ca49-4884-9122-a707163a5a79', 'e08dc431-e01e-4f2e-8480-3cad2bc1618d', 'ss', 117.71, NULL, '2025-12-31 08:06:23.990003+00'),
	('28f1a666-55f3-438c-befd-b3cf0e6c28a3', 'f59930ee-d59f-409a-bae9-24c562326b4b', 'ss', 115.51, NULL, '2025-12-31 08:06:23.990003+00'),
	('c35a24f4-e610-4ced-8559-331f96754561', '2976055b-1568-4e5f-89ba-1818ef1bd15e', 'ss', 165.34, NULL, '2025-12-31 08:06:23.990003+00'),
	('8bb1cf03-c384-48ef-9cf6-1227b2c7a9f6', 'ad9a3df0-8a86-434b-8aca-ad0128291508', 'ss', 273.36, NULL, '2025-12-31 08:06:23.990003+00'),
	('cca15d2f-74af-41d4-9334-4e7fe0a827ab', '6d6a4d21-acec-4779-8a79-cf87fcc1934e', 'ss', 286.59, NULL, '2025-12-31 08:06:23.990003+00'),
	('51517cba-93f1-47ad-bef4-8661b5835e50', 'fe163f60-bc12-4e78-ad22-d6401071bf00', 'ss', 55.55, NULL, '2025-12-31 08:06:23.990003+00'),
	('04064daa-2fbe-47c1-bf50-ef9ba5c47d04', '5b7dded8-d72c-49e0-bfe0-5e323fa39881', 'ss', 119.92, NULL, '2025-12-31 08:06:23.990003+00'),
	('43a1c7fe-067a-4c66-8b52-2083e159ddce', '26e7425e-21ff-4b94-a63b-147f2b6f3d77', 'ss', 119.92, NULL, '2025-12-31 08:06:23.990003+00'),
	('4ca07561-801b-4454-8029-157c8f5ac85d', '0cff085f-d946-4ac6-be3d-ed270f1ac434', 'ss', 300.61, NULL, '2025-12-31 08:06:23.990003+00'),
	('848045f9-6bb2-47b5-8422-35f2e16111d3', '3785bec8-abbf-4b84-8cfd-c59a54d1a2a3', 'ss', 167.74, NULL, '2025-12-31 08:06:23.990003+00'),
	('1c7aca6b-c6ca-4d72-9c07-9d1d15aebb02', 'e9470a76-f561-4d90-8af0-4d67ab4ba93a', 'ss', 167.74, NULL, '2025-12-31 08:06:23.990003+00'),
	('3fcc8507-500a-40ee-a28d-418f828e2b34', 'da9773c4-d787-4c18-8ae7-d1096edcf15b', 'ss', 167.74, NULL, '2025-12-31 08:06:23.990003+00'),
	('9c13317b-a98d-4d65-a5b9-739928ffad8c', 'c62c763d-99c3-45f4-8de4-62a7fbbe021e', 'ss', 167.74, NULL, '2025-12-31 08:06:23.990003+00'),
	('5b6c84b8-f7f2-45d9-92cc-34aaa8f081cf', 'aa29401c-d6c3-4801-a7c8-190e8c81d31a', 'ss', 111.33, NULL, '2025-12-31 08:06:23.990003+00'),
	('839a98b2-7bc4-48f5-b640-d1a8bb9193e7', '96678c1e-cbfd-4506-a606-0879b84c0020', 'ss', 111.33, NULL, '2025-12-31 08:06:23.990003+00'),
	('6d1268be-aae8-4ca0-8673-acff02559ce1', '397e0ed2-9591-4558-8d09-d8c0ace30bcf', 'dbr', 121.9, NULL, '2025-12-31 08:06:23.990003+00'),
	('87bb314b-39d3-4c08-a5da-bb1a56345852', '204b66e8-de3b-4322-80a5-28edad760cd9', 'dbr', 121.9, NULL, '2025-12-31 08:06:23.990003+00'),
	('485a0d22-c29d-499e-99bc-43ed298a778b', '4b2b48bb-4af3-40e4-9784-5e6bd7d0f701', 'dbr', 121.9, NULL, '2025-12-31 08:06:23.990003+00'),
	('9ad30901-6c0d-4fc1-9443-d2c08927719f', '31b8eb93-97b9-425f-85e4-d1396c500cba', 'dbr', 121.9, NULL, '2025-12-31 08:06:23.990003+00'),
	('a9051212-c6a9-4220-bd4f-30e89d8f2040', '93b3cc8f-eeae-49cc-a87d-042942d9cc8c', 'dbr', 121.9, NULL, '2025-12-31 08:06:23.990003+00'),
	('4a94627f-5e1c-4aaa-8dd8-eae0d7c58dfb', 'c6f23d40-867d-4866-9656-868f337a920e', 'dbr', 121.9, NULL, '2025-12-31 08:06:23.990003+00'),
	('27b99d43-84ba-4195-bc01-1c862f788d5f', '2daa23b1-a8d1-4eac-8078-615d3ab4e0eb', 'dbr', 121.9, NULL, '2025-12-31 08:06:23.990003+00'),
	('c807e1ff-c7e4-4d33-a35f-cd38aa79e950', 'b2085d8f-6742-44c8-8cf1-2b422089bcb6', 'dbr', 127.13, NULL, '2025-12-31 08:06:23.990003+00'),
	('6835e4f8-d582-4873-a327-4d75de663aad', '42c7282f-bc66-4a99-8c69-981b1f1e32ec', 'dbr', 127.13, NULL, '2025-12-31 08:06:23.990003+00'),
	('77eda89b-5515-4d00-8c9c-3e1f5e412597', 'e08dc431-e01e-4f2e-8480-3cad2bc1618d', 'dbr', 127.13, NULL, '2025-12-31 08:06:23.990003+00'),
	('d7f30641-2ce9-4abd-9f2d-99e32a31668d', 'f59930ee-d59f-409a-bae9-24c562326b4b', 'dbr', 124.76, NULL, '2025-12-31 08:06:23.990003+00'),
	('8e8348ae-b162-4fdf-b14f-3696cfb02eef', '2976055b-1568-4e5f-89ba-1818ef1bd15e', 'dbr', 178.56, NULL, '2025-12-31 08:06:23.990003+00'),
	('d7ca35c2-e2e8-45fe-b66a-ce70666558f8', 'ad9a3df0-8a86-434b-8aca-ad0128291508', 'dbr', 295.23, NULL, '2025-12-31 08:06:23.990003+00'),
	('dba0542c-e3fa-424c-82cc-7b3bb3c68eaa', '6d6a4d21-acec-4779-8a79-cf87fcc1934e', 'dbr', 309.51, NULL, '2025-12-31 08:06:23.990003+00'),
	('8a54a9c0-6262-426d-81df-fab247b90779', 'fe163f60-bc12-4e78-ad22-d6401071bf00', 'dbr', 59.99, NULL, '2025-12-31 08:06:23.990003+00'),
	('a8d6be1f-d623-4839-81dd-52173bfa49a9', '5b7dded8-d72c-49e0-bfe0-5e323fa39881', 'dbr', 129.52, NULL, '2025-12-31 08:06:23.990003+00'),
	('25b335e6-c755-47f9-b540-eef8ab7fe90e', '26e7425e-21ff-4b94-a63b-147f2b6f3d77', 'dbr', 129.52, NULL, '2025-12-31 08:06:23.990003+00'),
	('9a2fc50e-a828-4687-a3d4-f583e1adfb8d', '0cff085f-d946-4ac6-be3d-ed270f1ac434', 'dbr', 324.65, NULL, '2025-12-31 08:06:23.990003+00'),
	('c11eb4db-0619-4086-a4ae-6db2f0509361', '3785bec8-abbf-4b84-8cfd-c59a54d1a2a3', 'dbr', 181.15, NULL, '2025-12-31 08:06:23.990003+00'),
	('5fdb2a8c-4ccb-43b9-a9c4-ca31846cd6b6', 'e9470a76-f561-4d90-8af0-4d67ab4ba93a', 'dbr', 181.15, NULL, '2025-12-31 08:06:23.990003+00'),
	('71508209-edf5-4fd5-90c8-3f0bcd501937', 'da9773c4-d787-4c18-8ae7-d1096edcf15b', 'dbr', 181.15, NULL, '2025-12-31 08:06:23.990003+00'),
	('02deb980-a37d-4c6f-b087-5b5e81debe25', 'c62c763d-99c3-45f4-8de4-62a7fbbe021e', 'dbr', 181.15, NULL, '2025-12-31 08:06:23.990003+00'),
	('98e76e83-2cc9-4860-b5da-0dc5f817dc16', 'aa29401c-d6c3-4801-a7c8-190e8c81d31a', 'dbr', 120.24, NULL, '2025-12-31 08:06:23.990003+00'),
	('dd49d17d-cfe8-4324-83a4-e8fd1a7f579b', '96678c1e-cbfd-4506-a606-0879b84c0020', 'dbr', 120.24, NULL, '2025-12-31 08:06:23.990003+00'),
	('7e9898a5-9c67-4085-95db-05f6f0d1b7d8', '397e0ed2-9591-4558-8d09-d8c0ace30bcf', 'retailer', 136.52, NULL, '2025-12-31 08:06:23.990003+00'),
	('80d35cf0-a430-4cc9-9195-d7f8799ad741', '204b66e8-de3b-4322-80a5-28edad760cd9', 'retailer', 136.52, NULL, '2025-12-31 08:06:23.990003+00'),
	('7ac72d02-d397-484c-85e9-058218cc2308', '4b2b48bb-4af3-40e4-9784-5e6bd7d0f701', 'retailer', 136.52, NULL, '2025-12-31 08:06:23.990003+00'),
	('4c5bc69c-cb45-44cc-9fdf-9ae70d793dd3', '31b8eb93-97b9-425f-85e4-d1396c500cba', 'retailer', 136.52, NULL, '2025-12-31 08:06:23.990003+00'),
	('fac0147d-47ff-4cc0-97fc-3cac55695642', '93b3cc8f-eeae-49cc-a87d-042942d9cc8c', 'retailer', 136.52, NULL, '2025-12-31 08:06:23.990003+00'),
	('75e5155e-0cf9-43cc-9a71-29af7185eb96', 'c6f23d40-867d-4866-9656-868f337a920e', 'retailer', 136.52, NULL, '2025-12-31 08:06:23.990003+00'),
	('b99b1d7a-d6f2-4ff2-a25b-7d8ce20b9484', '2daa23b1-a8d1-4eac-8078-615d3ab4e0eb', 'retailer', 136.52, NULL, '2025-12-31 08:06:23.990003+00'),
	('bd91d933-8ab4-444b-b904-548ad891ddfd', 'b2085d8f-6742-44c8-8cf1-2b422089bcb6', 'retailer', 142.38, NULL, '2025-12-31 08:06:23.990003+00'),
	('82b463c6-8d47-48c3-8bcc-df6fc1bebb78', '42c7282f-bc66-4a99-8c69-981b1f1e32ec', 'retailer', 142.38, NULL, '2025-12-31 08:06:23.990003+00'),
	('c9c34956-88d9-4bf0-b290-f9e1b6cdbe21', 'e08dc431-e01e-4f2e-8480-3cad2bc1618d', 'retailer', 142.38, NULL, '2025-12-31 08:06:23.990003+00'),
	('78e11e91-88b6-47a4-9b43-9a18d938bf3f', 'f59930ee-d59f-409a-bae9-24c562326b4b', 'retailer', 139.73, NULL, '2025-12-31 08:06:23.990003+00'),
	('c5112666-ee2d-4034-ba64-c1237348826c', '2976055b-1568-4e5f-89ba-1818ef1bd15e', 'retailer', 199.99, NULL, '2025-12-31 08:06:23.990003+00'),
	('7112d86e-2ada-49d7-a39d-3d3efb56ede4', 'ad9a3df0-8a86-434b-8aca-ad0128291508', 'retailer', 330.66, NULL, '2025-12-31 08:06:23.990003+00'),
	('91066faf-030e-4d69-85b5-22e83690b8d2', '6d6a4d21-acec-4779-8a79-cf87fcc1934e', 'retailer', 346.66, NULL, '2025-12-31 08:06:23.990003+00'),
	('bac54648-efcd-4687-8f69-8415001d3539', 'fe163f60-bc12-4e78-ad22-d6401071bf00', 'retailer', 67.19, NULL, '2025-12-31 08:06:23.990003+00'),
	('c894d3ef-8025-4f08-9d76-c9d9d3b459a6', '5b7dded8-d72c-49e0-bfe0-5e323fa39881', 'retailer', 142.47, NULL, '2025-12-31 08:06:23.990003+00'),
	('6da869b8-c2f8-4217-a520-f8a7f471b9b4', '26e7425e-21ff-4b94-a63b-147f2b6f3d77', 'retailer', 142.47, NULL, '2025-12-31 08:06:23.990003+00'),
	('6e5f3204-37e9-408c-bb9f-c40fcf464d8f', '0cff085f-d946-4ac6-be3d-ed270f1ac434', 'retailer', 357.12, NULL, '2025-12-31 08:06:23.990003+00'),
	('ad353cf3-3405-4150-bd2a-c935373a4abe', '3785bec8-abbf-4b84-8cfd-c59a54d1a2a3', 'retailer', 199.27, NULL, '2025-12-31 08:06:23.990003+00'),
	('fb3a963a-c7f0-49b1-bf12-db194ce8d04e', 'e9470a76-f561-4d90-8af0-4d67ab4ba93a', 'retailer', 199.27, NULL, '2025-12-31 08:06:23.990003+00'),
	('5417f134-62cc-4ae2-a258-7abb97f13a51', 'da9773c4-d787-4c18-8ae7-d1096edcf15b', 'retailer', 199.27, NULL, '2025-12-31 08:06:23.990003+00'),
	('78e09abd-6c41-4978-a54e-afc6e3be7152', 'c62c763d-99c3-45f4-8de4-62a7fbbe021e', 'retailer', 199.27, NULL, '2025-12-31 08:06:23.990003+00'),
	('02067d6c-7fe6-476b-ae57-651b16c5b1bd', 'aa29401c-d6c3-4801-a7c8-190e8c81d31a', 'retailer', 132.26, NULL, '2025-12-31 08:06:23.990003+00'),
	('75d66f2d-e664-4fdb-8e04-c9694c87f663', '96678c1e-cbfd-4506-a606-0879b84c0020', 'retailer', 132.26, NULL, '2025-12-31 08:06:23.990003+00'),
	('11d09937-4163-49bc-9dc4-ea6a418430bf', '68c3883b-946f-4dfc-a018-f7b4ff91b5cd', 'cf', 68.61, NULL, '2026-01-07 09:10:39.01164+00'),
	('4e15f65f-aad5-4e45-bf07-3bc04d1257b7', 'b9a1d428-3038-4068-b847-a4259f78db66', 'cf', 85.76, NULL, '2026-01-07 09:10:39.01164+00'),
	('3eda61f2-310f-4b9c-8296-ef3edd7d7a09', 'abab84fe-21e8-4fdf-b29b-921dd976084b', 'cf', 85.76, NULL, '2026-01-07 09:10:39.01164+00'),
	('ac1c97d9-87e8-464a-9f47-071e6ccbcac4', '78a96073-134b-442c-b4ce-d578c7761a2a', 'cf', 85.76, NULL, '2026-01-07 09:10:39.01164+00'),
	('8f57d74b-4b0b-42db-a8d4-e5c53b7ecff3', 'ba303029-79f1-4925-8648-b2e43b734855', 'cf', 85.76, NULL, '2026-01-07 09:10:39.01164+00'),
	('19aceae6-343d-4545-acaf-da943613a466', '3f88d38e-9daa-4d37-95de-787b7c596eb0', 'cf', 85.76, NULL, '2026-01-07 09:10:39.01164+00'),
	('15750216-b9ad-4f16-9a15-5d74ed8d404b', 'c2a38662-f3d3-454d-8c05-07738facfbb5', 'cf', 85.76, NULL, '2026-01-07 09:10:39.01164+00'),
	('65279a37-b59c-493f-91cc-694d73bf1c52', '0f7b2585-3403-4c63-a206-99f31462b226', 'cf', 85.76, NULL, '2026-01-07 09:10:39.01164+00'),
	('5cde6a45-33d3-4008-ab32-b2d17b7d1a76', 'ca092f21-1fc0-485a-907d-f54174a82e73', 'cf', 91.48, NULL, '2026-01-07 09:10:39.01164+00'),
	('4ad0b4da-2a0e-4ab4-85b6-2d28e7fac8d5', '8b15297b-fa73-47eb-99e1-28a44a3db013', 'cf', 91.48, NULL, '2026-01-07 09:10:39.01164+00'),
	('e27c2f22-b8d5-43dd-aac9-e5b952253b9e', '8686af18-d741-40d7-b103-efb778595b2b', 'cf', 102.92, NULL, '2026-01-07 09:10:39.01164+00'),
	('9176759a-509d-43d0-9de0-e7e744280648', 'f117a33f-44d3-4997-b389-436af3247610', 'cf', 114.35, NULL, '2026-01-07 09:10:39.01164+00'),
	('8ff076ab-2d50-40fa-ba3b-f57de98e8de6', '28ead420-1605-453e-ac3e-6c8622528b05', 'cf', 114.35, NULL, '2026-01-07 09:10:39.01164+00'),
	('8589b85e-1f4b-44b5-8616-cdd40a709656', '9901c688-796c-49f7-885b-9f347f0aec78', 'cf', 142.94, NULL, '2026-01-07 09:10:39.01164+00'),
	('4c6102b7-4fc6-42f9-8a37-1c3fa45dbc37', 'cce2570e-0bd6-4494-9f9f-5eb8c4d15d55', 'cf', 142.94, NULL, '2026-01-07 09:10:39.01164+00'),
	('d949c46b-247f-4fa0-b648-966a910dea97', '68c3883b-946f-4dfc-a018-f7b4ff91b5cd', 'ss', 70.67, NULL, '2026-01-07 09:10:39.01164+00'),
	('58cede70-f3fa-42b2-8d17-40ca4cb3ea0c', 'b9a1d428-3038-4068-b847-a4259f78db66', 'ss', 88.33, NULL, '2026-01-07 09:10:39.01164+00'),
	('aa743c72-e94c-40bc-8048-90d4de25e197', 'abab84fe-21e8-4fdf-b29b-921dd976084b', 'ss', 88.33, NULL, '2026-01-07 09:10:39.01164+00'),
	('08a3a041-6710-4bbf-b55c-5a6e4d1a9a26', '78a96073-134b-442c-b4ce-d578c7761a2a', 'ss', 88.33, NULL, '2026-01-07 09:10:39.01164+00'),
	('34201536-0fca-4876-a42f-6fdef385889f', 'ba303029-79f1-4925-8648-b2e43b734855', 'ss', 88.33, NULL, '2026-01-07 09:10:39.01164+00'),
	('b94d2822-2c33-4177-a049-deaf62b5409c', '3f88d38e-9daa-4d37-95de-787b7c596eb0', 'ss', 88.33, NULL, '2026-01-07 09:10:39.01164+00'),
	('e5a6b4a9-cbdb-43bb-a256-bc3fe42df6b6', 'c2a38662-f3d3-454d-8c05-07738facfbb5', 'ss', 88.33, NULL, '2026-01-07 09:10:39.01164+00'),
	('85b81744-0fa6-454a-a122-2ff7a3cc2fd9', '0f7b2585-3403-4c63-a206-99f31462b226', 'ss', 88.33, NULL, '2026-01-07 09:10:39.01164+00'),
	('373e6554-9865-4c9e-9453-82dc28d68431', 'ca092f21-1fc0-485a-907d-f54174a82e73', 'ss', 94.22, NULL, '2026-01-07 09:10:39.01164+00'),
	('aa69a01b-ace3-46ff-a2a8-5d58984f7c77', '8b15297b-fa73-47eb-99e1-28a44a3db013', 'ss', 94.22, NULL, '2026-01-07 09:10:39.01164+00'),
	('5e9d850d-174a-4d9c-b5eb-f18c305097d3', '8686af18-d741-40d7-b103-efb778595b2b', 'ss', 106.01, NULL, '2026-01-07 09:10:39.01164+00'),
	('7470defe-d336-453b-a039-ed2272cb70dc', 'f117a33f-44d3-4997-b389-436af3247610', 'ss', 117.78, NULL, '2026-01-07 09:10:39.01164+00'),
	('b8afb532-088c-4522-ae33-9aa40972232c', '28ead420-1605-453e-ac3e-6c8622528b05', 'ss', 117.78, NULL, '2026-01-07 09:10:39.01164+00'),
	('b30f0aa0-74fa-4b0c-9542-e1c4c0db2301', '9901c688-796c-49f7-885b-9f347f0aec78', 'ss', 147.23, NULL, '2026-01-07 09:10:39.01164+00'),
	('82b4ea7c-8638-4e60-b73c-f11da84234b0', 'cce2570e-0bd6-4494-9f9f-5eb8c4d15d55', 'ss', 147.23, NULL, '2026-01-07 09:10:39.01164+00'),
	('fb0e2a31-5dc1-4241-96c2-75528e9c3865', '68c3883b-946f-4dfc-a018-f7b4ff91b5cd', 'dbr', 74.2, NULL, '2026-01-07 09:10:39.01164+00'),
	('1c062ef0-55c8-4caa-8898-aa8e9bc77309', 'b9a1d428-3038-4068-b847-a4259f78db66', 'dbr', 92.75, NULL, '2026-01-07 09:10:39.01164+00'),
	('a0c7c6fa-a73c-4c32-8e5b-de1469b79fa3', 'abab84fe-21e8-4fdf-b29b-921dd976084b', 'dbr', 92.75, NULL, '2026-01-07 09:10:39.01164+00'),
	('cea773fe-fd2d-40b6-931d-f5995f7ba9f4', '78a96073-134b-442c-b4ce-d578c7761a2a', 'dbr', 92.75, NULL, '2026-01-07 09:10:39.01164+00'),
	('12238804-7e71-4bb5-b965-2ac88190874c', 'ba303029-79f1-4925-8648-b2e43b734855', 'dbr', 92.75, NULL, '2026-01-07 09:10:39.01164+00'),
	('5aa43495-7bd8-4db8-92fc-ff44bed13ee4', '3f88d38e-9daa-4d37-95de-787b7c596eb0', 'dbr', 92.75, NULL, '2026-01-07 09:10:39.01164+00'),
	('1c112905-8796-4715-89b0-594cd682f76c', 'c2a38662-f3d3-454d-8c05-07738facfbb5', 'dbr', 92.75, NULL, '2026-01-07 09:10:39.01164+00'),
	('064db17d-55fa-4458-954d-8be33eaa4e09', '0f7b2585-3403-4c63-a206-99f31462b226', 'dbr', 92.75, NULL, '2026-01-07 09:10:39.01164+00'),
	('21674e79-032b-4e65-9151-7697436471a8', 'ca092f21-1fc0-485a-907d-f54174a82e73', 'dbr', 98.94, NULL, '2026-01-07 09:10:39.01164+00'),
	('908eb1ce-90ea-4de0-8d54-c72817d19a0e', '8b15297b-fa73-47eb-99e1-28a44a3db013', 'dbr', 98.94, NULL, '2026-01-07 09:10:39.01164+00'),
	('d2346537-9531-419e-a8c5-fd79d07d6256', '8686af18-d741-40d7-b103-efb778595b2b', 'dbr', 111.31, NULL, '2026-01-07 09:10:39.01164+00'),
	('b5ccbf47-d745-4b0a-b67a-8b59606aefe4', 'f117a33f-44d3-4997-b389-436af3247610', 'dbr', 123.67, NULL, '2026-01-07 09:10:39.01164+00'),
	('c9010990-3307-495f-b115-70a1dc49b930', '28ead420-1605-453e-ac3e-6c8622528b05', 'dbr', 123.67, NULL, '2026-01-07 09:10:39.01164+00'),
	('91f6fe57-f02e-49ac-8bd9-8b4abfcd3a20', '9901c688-796c-49f7-885b-9f347f0aec78', 'dbr', 154.59, NULL, '2026-01-07 09:10:39.01164+00'),
	('748dd44f-e144-4482-9dca-55d718874c0b', 'cce2570e-0bd6-4494-9f9f-5eb8c4d15d55', 'dbr', 154.59, NULL, '2026-01-07 09:10:39.01164+00'),
	('df089ac2-528f-4273-a3c7-0ce244278643', '68c3883b-946f-4dfc-a018-f7b4ff91b5cd', 'retailer', 81.62, NULL, '2026-01-07 09:10:39.01164+00'),
	('2191a625-31ae-4872-ba8d-ff819a976807', 'b9a1d428-3038-4068-b847-a4259f78db66', 'retailer', 102.02, NULL, '2026-01-07 09:10:39.01164+00'),
	('c5fda2b0-f320-481a-a15c-be2bda11e6d2', 'abab84fe-21e8-4fdf-b29b-921dd976084b', 'retailer', 102.02, NULL, '2026-01-07 09:10:39.01164+00'),
	('2b263aba-81c2-41a8-a57d-4c7d9e059747', '78a96073-134b-442c-b4ce-d578c7761a2a', 'retailer', 102.02, NULL, '2026-01-07 09:10:39.01164+00'),
	('cf547c1f-390a-4556-8fea-5d63a4a8bb85', 'ba303029-79f1-4925-8648-b2e43b734855', 'retailer', 102.02, NULL, '2026-01-07 09:10:39.01164+00'),
	('f0580294-3507-46ee-bacd-73e1c7da51c7', '3f88d38e-9daa-4d37-95de-787b7c596eb0', 'retailer', 102.02, NULL, '2026-01-07 09:10:39.01164+00'),
	('e6f95f95-6057-444f-99a7-11d7d07ae38d', 'c2a38662-f3d3-454d-8c05-07738facfbb5', 'retailer', 102.02, NULL, '2026-01-07 09:10:39.01164+00'),
	('2a7f6217-1670-43fa-b740-16dfe477e650', '0f7b2585-3403-4c63-a206-99f31462b226', 'retailer', 102.02, NULL, '2026-01-07 09:10:39.01164+00'),
	('6e6c1958-4022-4af2-9e02-23d3b1fc73fa', 'ca092f21-1fc0-485a-907d-f54174a82e73', 'retailer', 108.83, NULL, '2026-01-07 09:10:39.01164+00'),
	('1c848098-8804-470c-97eb-1df4bb6a29bd', '8b15297b-fa73-47eb-99e1-28a44a3db013', 'retailer', 108.83, NULL, '2026-01-07 09:10:39.01164+00'),
	('e349d026-524b-4654-88f4-987ea5c49108', '8686af18-d741-40d7-b103-efb778595b2b', 'retailer', 122.44, NULL, '2026-01-07 09:10:39.01164+00'),
	('2654e2f5-f641-4258-bcc9-052db69c1820', 'f117a33f-44d3-4997-b389-436af3247610', 'retailer', 136.04, NULL, '2026-01-07 09:10:39.01164+00'),
	('2c8716f8-caad-49a0-8888-2f7ec029a34a', '28ead420-1605-453e-ac3e-6c8622528b05', 'retailer', 136.04, NULL, '2026-01-07 09:10:39.01164+00'),
	('51ee4010-721c-483a-b8dd-dcae15fdbec8', '9901c688-796c-49f7-885b-9f347f0aec78', 'retailer', 170.05, NULL, '2026-01-07 09:10:39.01164+00'),
	('c2ad2566-6d33-4f25-a24d-26e29a0f68a8', 'cce2570e-0bd6-4494-9f9f-5eb8c4d15d55', 'retailer', 170.05, NULL, '2026-01-07 09:10:39.01164+00'),
	('8f220a8b-bbac-4e81-b295-92df0d7c7ee2', '76b53e03-35fb-49e8-a0a6-19fba5be7232', 'cf', 4.48, NULL, '2026-01-07 12:39:49.988137+00'),
	('9a898b57-11ef-4887-bff9-115598276096', '76b53e03-35fb-49e8-a0a6-19fba5be7232', 'ss', 4.75, NULL, '2026-01-07 12:39:49.988137+00'),
	('0c65991c-7d94-4249-bc5e-f1cf4f139192', '76b53e03-35fb-49e8-a0a6-19fba5be7232', 'dbr', 5.08, NULL, '2026-01-07 12:39:49.988137+00'),
	('52df7017-b590-4cbc-84fa-d941df59edda', '76b53e03-35fb-49e8-a0a6-19fba5be7232', 'retailer', 5.59, NULL, '2026-01-07 12:39:49.988137+00'),
	('082323db-66c8-4970-9fd6-219a6705e408', 'c4af0fc2-2065-4a6d-93db-5a38de664b45', 'cf', 14.67, NULL, '2026-01-08 09:11:20.036221+00'),
	('bdfa3a12-7a78-4be5-b319-1033a7bbe034', 'c4af0fc2-2065-4a6d-93db-5a38de664b45', 'ss', 15.11, NULL, '2026-01-08 09:11:20.036221+00'),
	('ce147f07-fd9c-47de-bc7a-99587a883035', 'c4af0fc2-2065-4a6d-93db-5a38de664b45', 'dbr', 16.16, NULL, '2026-01-08 09:11:20.036221+00'),
	('89059218-3a07-4358-8f05-14003d6f50cb', 'c4af0fc2-2065-4a6d-93db-5a38de664b45', 'retailer', 17.77, NULL, '2026-01-08 09:11:20.036221+00'),
	('8146cd70-6cbb-4edf-8880-4986c878093a', '1a3a4120-e32c-49ca-815b-267cd5a307aa', 'cf', 110.6, NULL, '2026-01-09 09:32:03.025627+00'),
	('f301a2db-f88d-4bed-b202-971936c429da', '1a3a4120-e32c-49ca-815b-267cd5a307aa', 'ss', 113.92, NULL, '2026-01-09 09:32:03.025627+00'),
	('378ae1c2-91fc-4a81-84dc-9c9cb99aa0a5', '1a3a4120-e32c-49ca-815b-267cd5a307aa', 'dbr', 121.89, NULL, '2026-01-09 09:32:03.025627+00'),
	('24f0b9bf-6c74-4723-9c58-637efde596b8', '1a3a4120-e32c-49ca-815b-267cd5a307aa', 'retailer', 136.51, NULL, '2026-01-09 09:32:03.025627+00'),
	('7c4a4538-23f9-4714-9561-bd7e981d411c', 'fcc59f7a-fe81-4ce3-ae42-a74b073589ef', 'cf', 110.6, NULL, '2026-01-09 09:32:03.025627+00'),
	('a51a1ea3-8552-4ddf-a4b2-61ed94049ca5', 'fcc59f7a-fe81-4ce3-ae42-a74b073589ef', 'ss', 113.92, NULL, '2026-01-09 09:32:03.025627+00'),
	('e377c89d-9399-4944-8166-bb91cbf48189', 'fcc59f7a-fe81-4ce3-ae42-a74b073589ef', 'dbr', 121.89, NULL, '2026-01-09 09:32:03.025627+00'),
	('6bf2178f-6003-49e6-baae-fc6e104cbe7c', 'fcc59f7a-fe81-4ce3-ae42-a74b073589ef', 'retailer', 136.51, NULL, '2026-01-09 09:32:03.025627+00'),
	('3b3a7421-2bf9-445e-8ec1-514f27c85c45', '4726f4eb-71ea-4473-9cfa-26a5b7881286', 'cf', 110.6, NULL, '2026-01-09 09:32:03.025627+00'),
	('d47e2220-dff0-4772-8367-ba0152bfbbd6', '4726f4eb-71ea-4473-9cfa-26a5b7881286', 'ss', 113.92, NULL, '2026-01-09 09:32:03.025627+00'),
	('3135c334-ab04-4568-9ee5-a4292bd257c3', '4726f4eb-71ea-4473-9cfa-26a5b7881286', 'dbr', 121.89, NULL, '2026-01-09 09:32:03.025627+00'),
	('eab6d315-15af-4508-8fd5-ccac8c5a0b4d', '4726f4eb-71ea-4473-9cfa-26a5b7881286', 'retailer', 136.51, NULL, '2026-01-09 09:32:03.025627+00'),
	('27717efc-524a-4551-9ee9-c8774e8ddb36', '4d579f2e-c3ef-4e10-abca-c7d4b4021df7', 'cf', 110.6, NULL, '2026-01-09 09:32:03.025627+00'),
	('3bf052aa-7a85-4f11-884d-b0524fce2761', '4d579f2e-c3ef-4e10-abca-c7d4b4021df7', 'ss', 113.92, NULL, '2026-01-09 09:32:03.025627+00'),
	('6458b7a6-3327-41f5-abbf-6db914f328f2', '4d579f2e-c3ef-4e10-abca-c7d4b4021df7', 'dbr', 121.89, NULL, '2026-01-09 09:32:03.025627+00'),
	('c3fff4ff-85cb-4b81-8cfa-9bc8d736ca47', '4d579f2e-c3ef-4e10-abca-c7d4b4021df7', 'retailer', 136.51, NULL, '2026-01-09 09:32:03.025627+00'),
	('45d130ab-bf62-4535-aa5f-ce47b5e65b39', '06ecbdd6-65e5-47be-9169-1b8e311ba8e7', 'cf', 110.6, NULL, '2026-01-09 09:32:03.025627+00'),
	('329e75ae-3bd4-4c9a-8771-c1d8dfcbb880', '06ecbdd6-65e5-47be-9169-1b8e311ba8e7', 'ss', 113.92, NULL, '2026-01-09 09:32:03.025627+00'),
	('1abe91a5-c434-40c4-bf4f-28b3657cc094', '06ecbdd6-65e5-47be-9169-1b8e311ba8e7', 'dbr', 121.89, NULL, '2026-01-09 09:32:03.025627+00'),
	('058a3a1c-c1bf-43a8-850d-6a7455a22599', '06ecbdd6-65e5-47be-9169-1b8e311ba8e7', 'retailer', 136.51, NULL, '2026-01-09 09:32:03.025627+00'),
	('82cb3536-ed4d-445a-8aec-8ecccc0166ad', '9c710c01-0b7f-4781-a699-2dd8ff0e4814', 'cf', 110.6, NULL, '2026-01-09 09:32:03.025627+00'),
	('e5b8b06b-8044-40e2-b4a8-20723811398b', '9c710c01-0b7f-4781-a699-2dd8ff0e4814', 'ss', 113.92, NULL, '2026-01-09 09:32:03.025627+00'),
	('54d6cdb3-ed76-4868-9942-f56363cc2798', '9c710c01-0b7f-4781-a699-2dd8ff0e4814', 'dbr', 121.89, NULL, '2026-01-09 09:32:03.025627+00'),
	('323d1649-9c40-4480-bdc4-991d01a705af', '9c710c01-0b7f-4781-a699-2dd8ff0e4814', 'retailer', 136.51, NULL, '2026-01-09 09:32:03.025627+00'),
	('20f28c5d-19a4-4cb1-9c82-b5dedeffa673', '2549044a-7cfc-49e5-8020-be6327f72d9b', 'cf', 110.6, NULL, '2026-01-09 09:32:03.025627+00'),
	('91c22d26-b072-4ae5-b766-070962f7f784', '2549044a-7cfc-49e5-8020-be6327f72d9b', 'ss', 113.92, NULL, '2026-01-09 09:32:03.025627+00'),
	('6f1070a7-8802-4ae2-8e25-6e7e55979430', '2549044a-7cfc-49e5-8020-be6327f72d9b', 'dbr', 121.89, NULL, '2026-01-09 09:32:03.025627+00'),
	('405d8450-e8bb-428b-8085-3ea26cd20157', '2549044a-7cfc-49e5-8020-be6327f72d9b', 'retailer', 136.51, NULL, '2026-01-09 09:32:03.025627+00'),
	('adc9e18d-f80e-4953-8d57-69e28cc93b35', 'a5e1df09-b9ed-4346-b1c2-95914675a4b1', 'cf', 115.79, NULL, '2026-01-09 09:32:03.025627+00'),
	('f1bf6abb-5913-4f83-9a73-cc554b9f2d3e', 'a5e1df09-b9ed-4346-b1c2-95914675a4b1', 'ss', 119.26, NULL, '2026-01-09 09:32:03.025627+00'),
	('4b6a5737-bc11-4c05-ab13-2a516244cb05', 'a5e1df09-b9ed-4346-b1c2-95914675a4b1', 'dbr', 127.61, NULL, '2026-01-09 09:32:03.025627+00'),
	('904e305a-ed76-4393-b286-ecf220645041', 'a5e1df09-b9ed-4346-b1c2-95914675a4b1', 'retailer', 142.92, NULL, '2026-01-09 09:32:03.025627+00'),
	('eacae99f-0599-4fc2-9446-22909c5749f2', 'b1b3cf77-0928-427b-be85-98fe99d7c71c', 'cf', 115.79, NULL, '2026-01-09 09:32:03.025627+00'),
	('b374755a-3221-43fc-9e23-1c278bbf4071', 'b1b3cf77-0928-427b-be85-98fe99d7c71c', 'ss', 119.26, NULL, '2026-01-09 09:32:03.025627+00'),
	('e1db21ff-e472-443d-bb83-3d9b653eacde', 'b1b3cf77-0928-427b-be85-98fe99d7c71c', 'dbr', 127.61, NULL, '2026-01-09 09:32:03.025627+00'),
	('ca8b110f-9d72-4faf-aaab-3174262b7d33', 'b1b3cf77-0928-427b-be85-98fe99d7c71c', 'retailer', 142.92, NULL, '2026-01-09 09:32:03.025627+00'),
	('c2320db5-7762-43fc-9816-826ba2bad1cf', '6d729a4d-78ca-46d7-9853-8cad400dc283', 'cf', 115.79, NULL, '2026-01-09 09:32:03.025627+00'),
	('fe49833b-babe-43b6-ab55-8084b82cfcd0', '6d729a4d-78ca-46d7-9853-8cad400dc283', 'ss', 119.26, NULL, '2026-01-09 09:32:03.025627+00'),
	('8d04067e-af97-4588-ab1b-9f15fce9d754', '6d729a4d-78ca-46d7-9853-8cad400dc283', 'dbr', 127.61, NULL, '2026-01-09 09:32:03.025627+00'),
	('92779e53-0a95-4deb-a3d3-d88b1602bfce', '6d729a4d-78ca-46d7-9853-8cad400dc283', 'retailer', 142.92, NULL, '2026-01-09 09:32:03.025627+00'),
	('b186caab-8aa4-46a8-9764-24e81560c473', '543c08de-225c-497a-980e-10c711c8370c', 'cf', 113.2, NULL, '2026-01-09 09:32:03.025627+00'),
	('6bc0c47d-fd0d-4752-8604-f0309c7d87c3', '543c08de-225c-497a-980e-10c711c8370c', 'ss', 116.6, NULL, '2026-01-09 09:32:03.025627+00'),
	('04391033-10c3-42b9-9818-b79136a81623', '543c08de-225c-497a-980e-10c711c8370c', 'dbr', 124.76, NULL, '2026-01-09 09:32:03.025627+00'),
	('413ed52d-b4d3-4624-a2e5-ce2c30891361', '543c08de-225c-497a-980e-10c711c8370c', 'retailer', 139.73, NULL, '2026-01-09 09:32:03.025627+00'),
	('4fd8ffc0-2656-4def-a125-ee8dd57b34e2', '1436fa04-7d83-4f21-8a14-c8525cf2a590', 'cf', 162.02, NULL, '2026-01-09 09:32:03.025627+00'),
	('3e5a5387-a54b-4266-9771-9fde717fd18c', '1436fa04-7d83-4f21-8a14-c8525cf2a590', 'ss', 166.88, NULL, '2026-01-09 09:32:03.025627+00'),
	('2c6bdcd2-104e-401d-9782-bdf99c0f8fd6', '1436fa04-7d83-4f21-8a14-c8525cf2a590', 'dbr', 178.56, NULL, '2026-01-09 09:32:03.025627+00'),
	('292e6dcd-cf2e-4e5a-9e0d-3010f6614460', '1436fa04-7d83-4f21-8a14-c8525cf2a590', 'retailer', 200.99, NULL, '2026-01-09 09:32:03.025627+00'),
	('6766a7f2-d236-4665-a02a-e01531191aea', '8b1b3812-680d-4d35-9aa1-85132cc8b7ad', 'cf', 267.88, NULL, '2026-01-09 09:32:03.025627+00'),
	('14a2a40e-9ebb-4d54-b2b7-4b9628bcb338', '8b1b3812-680d-4d35-9aa1-85132cc8b7ad', 'ss', 275.92, NULL, '2026-01-09 09:32:03.025627+00'),
	('0749fe01-ddee-4639-a37d-a62efd3b1cee', '8b1b3812-680d-4d35-9aa1-85132cc8b7ad', 'dbr', 295.24, NULL, '2026-01-09 09:32:03.025627+00'),
	('a6386092-8079-46b3-b0ca-9936a3c0a70f', '8b1b3812-680d-4d35-9aa1-85132cc8b7ad', 'retailer', 330.67, NULL, '2026-01-09 09:32:03.025627+00'),
	('cfd8f1c0-ca2e-415a-a4c8-616f4272f174', '361d5a18-694e-4421-b234-1e65eb218fce', 'cf', 280.84, NULL, '2026-01-09 09:32:03.025627+00'),
	('29f85b51-f111-4557-98d2-92f87ec93b80', '361d5a18-694e-4421-b234-1e65eb218fce', 'ss', 289.27, NULL, '2026-01-09 09:32:03.025627+00'),
	('3313dda2-276d-443c-a130-935aae1aa664', '361d5a18-694e-4421-b234-1e65eb218fce', 'dbr', 309.52, NULL, '2026-01-09 09:32:03.025627+00'),
	('b13c81bc-0df2-4c07-968b-3e8fda809c3a', '361d5a18-694e-4421-b234-1e65eb218fce', 'retailer', 346.66, NULL, '2026-01-09 09:32:03.025627+00'),
	('4fc70d46-def5-4413-85d7-f9b76b9aaadf', '171e5604-4f3a-4c51-a611-40a7b6d7eddc', 'cf', 54.43, NULL, '2026-01-09 09:32:03.025627+00'),
	('a1290e6b-9011-4ce1-937e-451bb5edf318', '171e5604-4f3a-4c51-a611-40a7b6d7eddc', 'ss', 56.06, NULL, '2026-01-09 09:32:03.025627+00'),
	('9de3f4b9-0bab-48d7-a449-85dc3679d2b9', '171e5604-4f3a-4c51-a611-40a7b6d7eddc', 'dbr', 59.99, NULL, '2026-01-09 09:32:03.025627+00'),
	('19cb574a-2fb3-4dc0-aae9-ca2ac1d24ebe', '171e5604-4f3a-4c51-a611-40a7b6d7eddc', 'retailer', 67.19, NULL, '2026-01-09 09:32:03.025627+00'),
	('a787fbc9-8b93-422d-ba3a-a858331e534a', '7cd57113-a676-428d-80fa-0f80919443ed', 'cf', 117.52, NULL, '2026-01-09 09:32:03.025627+00'),
	('0ed98490-5444-4f9a-8ae7-a11e586ff8de', '7cd57113-a676-428d-80fa-0f80919443ed', 'ss', 121.05, NULL, '2026-01-09 09:32:03.025627+00'),
	('4a1d0de9-d448-43cd-90cd-a5af3d9ac41a', '7cd57113-a676-428d-80fa-0f80919443ed', 'dbr', 129.52, NULL, '2026-01-09 09:32:03.025627+00'),
	('63d3c04e-8741-48e8-ab92-2ecd3814bea5', '7cd57113-a676-428d-80fa-0f80919443ed', 'retailer', 145.06, NULL, '2026-01-09 09:32:03.025627+00'),
	('0817dd8c-0989-4238-8558-5b50fe312ce7', 'bb7f44b1-5753-4004-88a1-12ba7393d710', 'cf', 117.52, NULL, '2026-01-09 09:32:03.025627+00'),
	('cf902870-d78a-4d1f-9e85-ee61ad189977', 'bb7f44b1-5753-4004-88a1-12ba7393d710', 'ss', 121.05, NULL, '2026-01-09 09:32:03.025627+00'),
	('3ba80e44-9e13-4484-8bd6-697afee7edf9', 'bb7f44b1-5753-4004-88a1-12ba7393d710', 'dbr', 129.52, NULL, '2026-01-09 09:32:03.025627+00'),
	('a42cacd6-aacf-48eb-98c7-4b8fe4c379a5', 'bb7f44b1-5753-4004-88a1-12ba7393d710', 'retailer', 145.06, NULL, '2026-01-09 09:32:03.025627+00'),
	('4a1ca432-bb73-4cfc-b06f-7f54e2e54fb3', '65d0b465-938e-430b-9cd7-7fdebae429cf', 'cf', 294.59, NULL, '2026-01-09 09:32:03.025627+00'),
	('bada8b5a-eb05-4810-bbeb-22d7abf2fad1', '65d0b465-938e-430b-9cd7-7fdebae429cf', 'ss', 303.43, NULL, '2026-01-09 09:32:03.025627+00'),
	('05d898c6-87ea-4328-90e6-57adef1ad04c', '65d0b465-938e-430b-9cd7-7fdebae429cf', 'dbr', 324.67, NULL, '2026-01-09 09:32:03.025627+00'),
	('30e06b81-8b7d-4f91-a966-7b16ddaf3ebf', '65d0b465-938e-430b-9cd7-7fdebae429cf', 'retailer', 363.63, NULL, '2026-01-09 09:32:03.025627+00'),
	('1ec1eece-35d5-4c85-b9f4-e578e11e7d5f', '4896d09b-fd2d-489a-9b56-e865ed8ca682', 'cf', 164.18, NULL, '2026-01-09 09:32:03.025627+00'),
	('41c0c996-3de7-4983-904a-bc5acffd923d', '4896d09b-fd2d-489a-9b56-e865ed8ca682', 'ss', 169.11, NULL, '2026-01-09 09:32:03.025627+00'),
	('2a668a18-b304-4fd7-8590-298367ecac1c', '4896d09b-fd2d-489a-9b56-e865ed8ca682', 'dbr', 180.95, NULL, '2026-01-09 09:32:03.025627+00'),
	('f1b79a28-05a3-46f8-acf4-a6765bc1896c', '4896d09b-fd2d-489a-9b56-e865ed8ca682', 'retailer', 202.66, NULL, '2026-01-09 09:32:03.025627+00'),
	('a80da565-4a05-4ee0-bd86-696779997d65', '76479a76-6cda-4d68-80b5-37c2c1ce87a2', 'cf', 164.18, NULL, '2026-01-09 09:32:03.025627+00'),
	('0630faa8-cf87-4f38-b298-7d988d6f6e79', '76479a76-6cda-4d68-80b5-37c2c1ce87a2', 'ss', 169.11, NULL, '2026-01-09 09:32:03.025627+00'),
	('a4a4f82b-28f0-4ba1-b655-cfae70a4d112', '76479a76-6cda-4d68-80b5-37c2c1ce87a2', 'dbr', 180.95, NULL, '2026-01-09 09:32:03.025627+00'),
	('eb8dfbf2-9d9a-4e12-9b22-0fc08dbdaff5', '76479a76-6cda-4d68-80b5-37c2c1ce87a2', 'retailer', 202.66, NULL, '2026-01-09 09:32:03.025627+00'),
	('984dd969-17d4-436f-974d-5177b9aeaaad', '217871d8-55ed-41db-aacc-9135c6edfa6c', 'cf', 164.18, NULL, '2026-01-09 09:32:03.025627+00'),
	('21a4dab1-3354-431f-8b6b-5fff01a2995b', '217871d8-55ed-41db-aacc-9135c6edfa6c', 'ss', 169.11, NULL, '2026-01-09 09:32:03.025627+00'),
	('59944f1a-b5a7-41b9-9965-5ff3e5ac94af', '217871d8-55ed-41db-aacc-9135c6edfa6c', 'dbr', 180.95, NULL, '2026-01-09 09:32:03.025627+00'),
	('eba6da83-ab14-43a1-8d2d-81a69c08cb5d', '217871d8-55ed-41db-aacc-9135c6edfa6c', 'retailer', 202.66, NULL, '2026-01-09 09:32:03.025627+00'),
	('35c7f35f-21fb-4720-9772-2392d43c12fa', '65cd1d75-8ac0-43ac-a1f1-36fa3d0b00ce', 'cf', 164.18, NULL, '2026-01-09 09:32:03.025627+00'),
	('45788652-6a92-461b-bd5f-86de87af886b', '65cd1d75-8ac0-43ac-a1f1-36fa3d0b00ce', 'ss', 169.11, NULL, '2026-01-09 09:32:03.025627+00'),
	('22ab6f63-7a40-4ce8-8fef-a4a5ae5568f5', '65cd1d75-8ac0-43ac-a1f1-36fa3d0b00ce', 'dbr', 180.95, NULL, '2026-01-09 09:32:03.025627+00'),
	('5af29a46-ff9a-4b1e-b833-1d56603b68ea', '65cd1d75-8ac0-43ac-a1f1-36fa3d0b00ce', 'retailer', 202.66, NULL, '2026-01-09 09:32:03.025627+00'),
	('a664c0f9-7539-4924-ac70-87a530078cd3', '3e3afea5-75bc-4b59-9772-c1324cd11aaf', 'cf', 109.74, NULL, '2026-01-09 09:32:03.025627+00'),
	('e28a0ef8-c7b5-4a41-8ef3-b845e3cb6b5f', '3e3afea5-75bc-4b59-9772-c1324cd11aaf', 'ss', 113.03, NULL, '2026-01-09 09:32:03.025627+00'),
	('1cf1bf3d-b341-4b1a-87cb-e6623275d54a', '3e3afea5-75bc-4b59-9772-c1324cd11aaf', 'dbr', 120.94, NULL, '2026-01-09 09:32:03.025627+00'),
	('1877467a-a993-4a15-836e-2f63aedf7a99', '3e3afea5-75bc-4b59-9772-c1324cd11aaf', 'retailer', 135.45, NULL, '2026-01-09 09:32:03.025627+00'),
	('3b552b40-1642-496e-9e58-f768bf1d9426', 'e1087ee7-e232-4ab4-a677-821eb0dfc0a8', 'cf', 109.74, NULL, '2026-01-09 09:32:03.025627+00'),
	('72161f0e-aacf-4db4-8268-ab1e1366f10d', 'e1087ee7-e232-4ab4-a677-821eb0dfc0a8', 'ss', 113.03, NULL, '2026-01-09 09:32:03.025627+00'),
	('1530781b-d60e-40b6-a693-6ea68f76c2b6', 'e1087ee7-e232-4ab4-a677-821eb0dfc0a8', 'dbr', 120.94, NULL, '2026-01-09 09:32:03.025627+00'),
	('1879a286-3990-40f8-bca9-c39dec963c62', 'e1087ee7-e232-4ab4-a677-821eb0dfc0a8', 'retailer', 135.45, NULL, '2026-01-09 09:32:03.025627+00'),
	('f113662f-a137-40e1-96f9-ee506d915321', 'b1b80887-6521-4d62-abed-f0f978a8841f', 'cf', 109.58, NULL, '2026-01-09 09:40:17.455437+00'),
	('85516cbc-b0e2-4597-91f5-1d410afd687e', 'b1b80887-6521-4d62-abed-f0f978a8841f', 'ss', 112.87, NULL, '2026-01-09 09:40:17.455437+00'),
	('cda648c8-ff4d-40a2-a57d-5db8a67de509', 'b1b80887-6521-4d62-abed-f0f978a8841f', 'dbr', 121.9, NULL, '2026-01-09 09:40:17.455437+00'),
	('1f160b8a-814b-4b9b-9b44-5e114ae0e8db', 'b1b80887-6521-4d62-abed-f0f978a8841f', 'retailer', 136.52, NULL, '2026-01-09 09:40:17.455437+00'),
	('86c64ec6-3684-48c1-87cd-431b12966183', '5c382045-6410-45aa-8912-065b4f744161', 'cf', 109.58, NULL, '2026-01-09 09:40:17.455437+00'),
	('70a47802-0c38-4f38-84c2-56d1ce99fb71', '5c382045-6410-45aa-8912-065b4f744161', 'ss', 112.87, NULL, '2026-01-09 09:40:17.455437+00'),
	('78445cdb-51ff-4af8-93b9-db27a4326072', '5c382045-6410-45aa-8912-065b4f744161', 'dbr', 121.9, NULL, '2026-01-09 09:40:17.455437+00'),
	('0eb22e7a-48bd-4b07-9ae6-dae7a95d7135', '5c382045-6410-45aa-8912-065b4f744161', 'retailer', 136.52, NULL, '2026-01-09 09:40:17.455437+00'),
	('7f8fb1ad-5089-4390-8014-6d214a79b54a', '4b48b936-ac8e-4d8b-a259-b65935aafed7', 'cf', 109.58, NULL, '2026-01-09 09:40:17.455437+00'),
	('a9b234f8-5a35-4e7d-964f-c7e2414d9eae', '4b48b936-ac8e-4d8b-a259-b65935aafed7', 'ss', 112.87, NULL, '2026-01-09 09:40:17.455437+00'),
	('7a5c56de-1dd2-472f-aa80-ed8194944a84', '4b48b936-ac8e-4d8b-a259-b65935aafed7', 'dbr', 121.9, NULL, '2026-01-09 09:40:17.455437+00'),
	('d8bbb85a-1ceb-4787-88c3-91503e1a5e7f', '4b48b936-ac8e-4d8b-a259-b65935aafed7', 'retailer', 136.52, NULL, '2026-01-09 09:40:17.455437+00'),
	('d2f44292-ce5f-4116-b3ed-5f9af430683f', '43a8922d-fcfd-4dc4-990c-220bcd735969', 'cf', 109.58, NULL, '2026-01-09 09:40:17.455437+00'),
	('262a6d43-9e8f-428d-b185-d4b534be809e', '43a8922d-fcfd-4dc4-990c-220bcd735969', 'ss', 112.87, NULL, '2026-01-09 09:40:17.455437+00'),
	('6c520e90-d25b-4e9c-9373-60cddaa15c15', '43a8922d-fcfd-4dc4-990c-220bcd735969', 'dbr', 121.9, NULL, '2026-01-09 09:40:17.455437+00'),
	('d00103c2-ff75-4c62-9a85-57e14c27be07', '43a8922d-fcfd-4dc4-990c-220bcd735969', 'retailer', 136.52, NULL, '2026-01-09 09:40:17.455437+00'),
	('b1ea03f2-7c90-4922-86d6-28a1d6d140ad', 'f6fa4dd0-ecd7-42ed-aa32-a7cdb243ed49', 'cf', 109.58, NULL, '2026-01-09 09:40:17.455437+00'),
	('9e793595-7a9e-42f4-b957-124260ff1c12', 'f6fa4dd0-ecd7-42ed-aa32-a7cdb243ed49', 'ss', 112.87, NULL, '2026-01-09 09:40:17.455437+00'),
	('8cc00ced-c90d-4fb0-8471-d3fc4601bacb', 'f6fa4dd0-ecd7-42ed-aa32-a7cdb243ed49', 'dbr', 121.9, NULL, '2026-01-09 09:40:17.455437+00'),
	('880b7081-1cee-420c-adde-5b2728364cf2', 'f6fa4dd0-ecd7-42ed-aa32-a7cdb243ed49', 'retailer', 136.52, NULL, '2026-01-09 09:40:17.455437+00'),
	('429f77df-e07e-425c-9146-13cf6536dc59', 'fbe95461-90d8-4f0d-af2d-a48f2525c7ab', 'cf', 109.58, NULL, '2026-01-09 09:40:17.455437+00'),
	('477ef382-11d2-4eef-87e7-57a5e5426a0c', 'fbe95461-90d8-4f0d-af2d-a48f2525c7ab', 'ss', 112.87, NULL, '2026-01-09 09:40:17.455437+00'),
	('452e3522-cd5f-4653-982b-f5d39f1acb31', 'fbe95461-90d8-4f0d-af2d-a48f2525c7ab', 'dbr', 121.9, NULL, '2026-01-09 09:40:17.455437+00'),
	('eabe5248-71e5-44af-a175-1cc4c96f8306', 'fbe95461-90d8-4f0d-af2d-a48f2525c7ab', 'retailer', 136.52, NULL, '2026-01-09 09:40:17.455437+00'),
	('f2e00e12-3f0b-4328-94b1-eb1da80fc526', 'da9a9ead-9c7e-47f8-8276-5fb37d894325', 'cf', 109.58, NULL, '2026-01-09 09:40:17.455437+00'),
	('cf00da28-7c60-4933-bc3f-a7bb6ea642c1', 'da9a9ead-9c7e-47f8-8276-5fb37d894325', 'ss', 112.87, NULL, '2026-01-09 09:40:17.455437+00'),
	('6bca5d68-e76b-47e0-91f6-e1d94c7c090e', 'da9a9ead-9c7e-47f8-8276-5fb37d894325', 'dbr', 121.9, NULL, '2026-01-09 09:40:17.455437+00'),
	('dd1dd522-8275-4472-a0cf-655ad92444a6', 'da9a9ead-9c7e-47f8-8276-5fb37d894325', 'retailer', 136.52, NULL, '2026-01-09 09:40:17.455437+00'),
	('b4607538-de48-4661-b8c1-12704df815f3', '24d6c763-f5bf-487e-8daf-67e16baadb0b', 'cf', 114.28, NULL, '2026-01-09 09:40:17.455437+00'),
	('79d34a2e-41bb-4341-8925-bdb58efe4b07', '24d6c763-f5bf-487e-8daf-67e16baadb0b', 'ss', 117.71, NULL, '2026-01-09 09:40:17.455437+00'),
	('1dbe6f88-0f81-402c-a710-cab03ed85c5f', '24d6c763-f5bf-487e-8daf-67e16baadb0b', 'dbr', 127.13, NULL, '2026-01-09 09:40:17.455437+00'),
	('8dca4a54-414c-466e-80ff-597ebe35c1b4', '24d6c763-f5bf-487e-8daf-67e16baadb0b', 'retailer', 142.38, NULL, '2026-01-09 09:40:17.455437+00'),
	('64dc55b1-46f8-436b-a713-815fccc89a0e', 'f4ab90a9-e595-448a-8216-e5b65d75e286', 'cf', 114.28, NULL, '2026-01-09 09:40:17.455437+00'),
	('c98737d9-8bd2-4856-bc50-542e7ff73294', 'f4ab90a9-e595-448a-8216-e5b65d75e286', 'ss', 117.71, NULL, '2026-01-09 09:40:17.455437+00'),
	('bf7de412-26a0-49a0-b3c9-c5937bf2743e', 'f4ab90a9-e595-448a-8216-e5b65d75e286', 'dbr', 127.13, NULL, '2026-01-09 09:40:17.455437+00'),
	('bf0e3cc0-2495-4529-9048-d9c96fe9315c', 'f4ab90a9-e595-448a-8216-e5b65d75e286', 'retailer', 142.38, NULL, '2026-01-09 09:40:17.455437+00'),
	('fd99b1ef-cc04-4c9f-93f1-6b91f4a56511', 'c7104ce0-21ee-4c61-9558-16d336aeac12', 'cf', 114.28, NULL, '2026-01-09 09:40:17.455437+00'),
	('3c79a129-21d9-49f5-a969-55ebc8724900', 'c7104ce0-21ee-4c61-9558-16d336aeac12', 'ss', 117.71, NULL, '2026-01-09 09:40:17.455437+00'),
	('74dc4200-f771-48e3-8ad7-947facaae0f4', 'c7104ce0-21ee-4c61-9558-16d336aeac12', 'dbr', 127.13, NULL, '2026-01-09 09:40:17.455437+00'),
	('a0a282f0-65c9-4209-be7f-4ef28931676e', 'c7104ce0-21ee-4c61-9558-16d336aeac12', 'retailer', 142.38, NULL, '2026-01-09 09:40:17.455437+00'),
	('5c031eea-25d2-45c3-b02a-41d521b76fb6', '1a3bd88f-e8a0-4a63-8110-bdedcd320def', 'cf', 112.15, NULL, '2026-01-09 09:40:17.455437+00'),
	('dae934ce-80a8-43ac-9609-1fd7a3b60c83', '1a3bd88f-e8a0-4a63-8110-bdedcd320def', 'ss', 115.51, NULL, '2026-01-09 09:40:17.455437+00'),
	('95b55720-44b6-4eb2-9d8d-ebf6f3a68073', '1a3bd88f-e8a0-4a63-8110-bdedcd320def', 'dbr', 124.76, NULL, '2026-01-09 09:40:17.455437+00'),
	('6d1a6a0f-4d38-431c-8134-c9788fd309b0', '1a3bd88f-e8a0-4a63-8110-bdedcd320def', 'retailer', 139.73, NULL, '2026-01-09 09:40:17.455437+00'),
	('cf34315d-cd29-448c-bcfb-4b29ae3c64a9', 'de5cf960-ec23-4d5b-8f6f-ed758c715d40', 'cf', 160.52, NULL, '2026-01-09 09:40:17.455437+00'),
	('2cd26bcd-30ee-44ed-9f5b-5e9e6956d26a', 'de5cf960-ec23-4d5b-8f6f-ed758c715d40', 'ss', 165.34, NULL, '2026-01-09 09:40:17.455437+00'),
	('65b20066-328b-4bbc-a6c1-a97298fbb10a', 'de5cf960-ec23-4d5b-8f6f-ed758c715d40', 'dbr', 178.56, NULL, '2026-01-09 09:40:17.455437+00'),
	('580eaf54-06b3-4d04-9179-49b436ebe0fc', 'de5cf960-ec23-4d5b-8f6f-ed758c715d40', 'retailer', 199.99, NULL, '2026-01-09 09:40:17.455437+00'),
	('3d416d1a-9658-4d69-a56e-f402deefbabb', '4611c6d0-f7df-4e02-a42c-2bf2bc636224', 'cf', 265.4, NULL, '2026-01-09 09:40:17.455437+00'),
	('428f6de8-ad71-4d52-b989-0d113cacb5d6', '4611c6d0-f7df-4e02-a42c-2bf2bc636224', 'ss', 273.36, NULL, '2026-01-09 09:40:17.455437+00'),
	('16f559e3-7e5f-4ac9-bce2-900d0bdfad9a', '4611c6d0-f7df-4e02-a42c-2bf2bc636224', 'dbr', 295.23, NULL, '2026-01-09 09:40:17.455437+00'),
	('e64bd7cf-794d-4503-882f-810130254e21', '4611c6d0-f7df-4e02-a42c-2bf2bc636224', 'retailer', 330.66, NULL, '2026-01-09 09:40:17.455437+00'),
	('fe3a5869-5772-40d3-8f92-c6a5444e46c1', 'be447d8e-f288-4f0a-b77a-e1a4cc2ed662', 'cf', 278.24, NULL, '2026-01-09 09:40:17.455437+00'),
	('f78e6cb7-f302-4e4a-b24f-76a43598d7ab', 'be447d8e-f288-4f0a-b77a-e1a4cc2ed662', 'ss', 286.59, NULL, '2026-01-09 09:40:17.455437+00'),
	('002e4c87-e783-409e-a122-e552cc47dcf3', 'be447d8e-f288-4f0a-b77a-e1a4cc2ed662', 'dbr', 309.51, NULL, '2026-01-09 09:40:17.455437+00'),
	('202ad69d-ecff-454f-b185-0ece447625b1', 'be447d8e-f288-4f0a-b77a-e1a4cc2ed662', 'retailer', 346.66, NULL, '2026-01-09 09:40:17.455437+00'),
	('f1eb94c2-2121-4fbc-81de-e888a55c00a9', '2329f808-5af6-4501-876d-0804e99a2a24', 'cf', 53.93, NULL, '2026-01-09 09:40:17.455437+00'),
	('c1f08f2a-3812-4ca0-ab49-563513682513', '2329f808-5af6-4501-876d-0804e99a2a24', 'ss', 55.55, NULL, '2026-01-09 09:40:17.455437+00'),
	('7c04f670-fe75-4135-b836-6895b5ec37db', '2329f808-5af6-4501-876d-0804e99a2a24', 'dbr', 59.99, NULL, '2026-01-09 09:40:17.455437+00'),
	('46a53f2e-e4f9-4eba-9115-37baaafd4a5a', '2329f808-5af6-4501-876d-0804e99a2a24', 'retailer', 67.19, NULL, '2026-01-09 09:40:17.455437+00'),
	('5772cf58-8afd-4d94-ae4a-973b0112f3e7', 'b6aba17e-c013-4dc9-bb0d-bb64967c2244', 'cf', 116.43, NULL, '2026-01-09 09:40:17.455437+00'),
	('d92a4e9a-3d11-4ff5-8bb0-9d88f8290a66', 'b6aba17e-c013-4dc9-bb0d-bb64967c2244', 'ss', 119.92, NULL, '2026-01-09 09:40:17.455437+00'),
	('95367143-c2a1-4c18-b207-49f00a888b75', 'b6aba17e-c013-4dc9-bb0d-bb64967c2244', 'dbr', 129.52, NULL, '2026-01-09 09:40:17.455437+00'),
	('5cc4bd4c-a843-4dbe-837f-6f8102a9d276', 'b6aba17e-c013-4dc9-bb0d-bb64967c2244', 'retailer', 142.47, NULL, '2026-01-09 09:40:17.455437+00'),
	('0eacac70-18f0-498f-b2ce-c037bab46c3f', '1c89fcb5-ddd8-4d5a-af5f-16729faa5ce7', 'cf', 116.43, NULL, '2026-01-09 09:40:17.455437+00'),
	('50b60099-e30a-4930-9a10-df80bc3cd10a', '1c89fcb5-ddd8-4d5a-af5f-16729faa5ce7', 'ss', 119.92, NULL, '2026-01-09 09:40:17.455437+00'),
	('01a53470-7226-4212-bc9c-6f13ca775d1d', '1c89fcb5-ddd8-4d5a-af5f-16729faa5ce7', 'dbr', 129.52, NULL, '2026-01-09 09:40:17.455437+00'),
	('50bfd80d-8fdd-4d94-a6ce-252742fce969', '1c89fcb5-ddd8-4d5a-af5f-16729faa5ce7', 'retailer', 142.47, NULL, '2026-01-09 09:40:17.455437+00'),
	('14c11661-487e-409f-a0c5-e3d4b806de72', '7c47d18c-99af-46a4-a48f-30ddc8ecb817', 'cf', 291.85, NULL, '2026-01-09 09:40:17.455437+00'),
	('ff1d5d9a-0be7-419d-8a61-c3303791872b', '7c47d18c-99af-46a4-a48f-30ddc8ecb817', 'ss', 300.61, NULL, '2026-01-09 09:40:17.455437+00'),
	('468b1570-8366-4820-ae48-676ef522933a', '7c47d18c-99af-46a4-a48f-30ddc8ecb817', 'dbr', 324.65, NULL, '2026-01-09 09:40:17.455437+00'),
	('f88e0705-1576-4c63-824e-d4108814cbf5', '7c47d18c-99af-46a4-a48f-30ddc8ecb817', 'retailer', 357.12, NULL, '2026-01-09 09:40:17.455437+00'),
	('8c064110-a42f-4ea4-a48c-ac7fddd77def', '569f0487-3975-4617-b5aa-4c02026d499b', 'cf', 162.85, NULL, '2026-01-09 09:40:17.455437+00'),
	('27877b72-dc2f-41b8-87a4-05897f8fd3ea', '569f0487-3975-4617-b5aa-4c02026d499b', 'ss', 167.74, NULL, '2026-01-09 09:40:17.455437+00'),
	('334c3a26-2b07-4007-b911-a9339f75b491', '569f0487-3975-4617-b5aa-4c02026d499b', 'dbr', 181.15, NULL, '2026-01-09 09:40:17.455437+00'),
	('d5966288-aabb-43a8-b7ae-49d7fd8eddea', '569f0487-3975-4617-b5aa-4c02026d499b', 'retailer', 199.27, NULL, '2026-01-09 09:40:17.455437+00'),
	('9567958c-dc52-4804-a824-4bc3ba427ffb', '938eb38a-6efa-4b3c-bf30-76704f58631b', 'cf', 162.85, NULL, '2026-01-09 09:40:17.455437+00'),
	('50233597-53de-4015-bcd4-40da826aa2bf', '938eb38a-6efa-4b3c-bf30-76704f58631b', 'ss', 167.74, NULL, '2026-01-09 09:40:17.455437+00'),
	('44cbe661-3f5d-4f93-a34e-ecfe7b972686', '938eb38a-6efa-4b3c-bf30-76704f58631b', 'dbr', 181.15, NULL, '2026-01-09 09:40:17.455437+00'),
	('2b968cf9-e88d-4629-a91d-159a0c04cb7e', '938eb38a-6efa-4b3c-bf30-76704f58631b', 'retailer', 199.27, NULL, '2026-01-09 09:40:17.455437+00'),
	('bbbb8b8f-c244-45e5-951e-cdd08bb38ead', 'f2d73457-9d9d-4388-b621-d10df5ca018c', 'cf', 162.85, NULL, '2026-01-09 09:40:17.455437+00'),
	('b441e707-c5ae-4526-9e87-b56f1cede68b', 'f2d73457-9d9d-4388-b621-d10df5ca018c', 'ss', 167.74, NULL, '2026-01-09 09:40:17.455437+00'),
	('024f013b-8e36-4280-a04f-3da63ba7e83b', 'f2d73457-9d9d-4388-b621-d10df5ca018c', 'dbr', 181.15, NULL, '2026-01-09 09:40:17.455437+00'),
	('eda2a96f-2012-4de9-aa38-bb9e96508207', 'f2d73457-9d9d-4388-b621-d10df5ca018c', 'retailer', 199.27, NULL, '2026-01-09 09:40:17.455437+00'),
	('416bb006-c0ce-4db6-9ec4-f58ca621ea64', '6524d9a7-d38f-469b-87cf-34971c2f9562', 'cf', 162.85, NULL, '2026-01-09 09:40:17.455437+00'),
	('c6ffd6b2-b6ec-47fe-aad8-6432a328cd72', '6524d9a7-d38f-469b-87cf-34971c2f9562', 'ss', 167.74, NULL, '2026-01-09 09:40:17.455437+00'),
	('879d51dd-9bf1-46c2-8ae1-eb91fed0e2e5', '6524d9a7-d38f-469b-87cf-34971c2f9562', 'dbr', 181.15, NULL, '2026-01-09 09:40:17.455437+00'),
	('47f70620-64d5-4a34-b55d-a05fa73c7386', '6524d9a7-d38f-469b-87cf-34971c2f9562', 'retailer', 199.27, NULL, '2026-01-09 09:40:17.455437+00'),
	('763b8912-d7df-43a0-b55e-4cdb21f22477', '79865d76-4994-4b02-977b-0593df58e921', 'cf', 108.09, NULL, '2026-01-09 09:40:17.455437+00'),
	('7c3fcbfc-fabf-4c4a-b94f-73af1562e81a', '79865d76-4994-4b02-977b-0593df58e921', 'ss', 111.33, NULL, '2026-01-09 09:40:17.455437+00'),
	('18fc3260-aad6-4e48-b700-dfd06c7110ec', '79865d76-4994-4b02-977b-0593df58e921', 'dbr', 120.24, NULL, '2026-01-09 09:40:17.455437+00'),
	('ab898846-118a-4ff4-ba57-1365c2843161', '79865d76-4994-4b02-977b-0593df58e921', 'retailer', 132.26, NULL, '2026-01-09 09:40:17.455437+00'),
	('d1c4d1b9-2d3b-4dd5-9e34-99423141b6f9', '47047438-7219-46a6-b934-87d16523e8a0', 'cf', 108.09, NULL, '2026-01-09 09:40:17.455437+00'),
	('d3b92026-b20a-46a6-84aa-73215a7167aa', '47047438-7219-46a6-b934-87d16523e8a0', 'ss', 111.33, NULL, '2026-01-09 09:40:17.455437+00'),
	('1bcce142-81e1-4b84-a42f-2f983a8d90aa', '47047438-7219-46a6-b934-87d16523e8a0', 'dbr', 120.24, NULL, '2026-01-09 09:40:17.455437+00'),
	('7d1c8ec7-3d62-472a-8695-aa9e4d1a8ce8', '47047438-7219-46a6-b934-87d16523e8a0', 'retailer', 132.26, NULL, '2026-01-09 09:40:17.455437+00'),
	('5caa7d3c-2dba-4b9b-848a-41f159f36cb2', 'dc197278-cc41-4b25-af7b-d426ad98c469', 'cf', 68.61, NULL, '2026-01-09 09:48:55.125211+00'),
	('af80b958-5473-469f-afea-8e54a83ecca0', 'd345a0e0-906b-4371-873c-e2e864c27e60', 'cf', 68.61, NULL, '2026-01-09 09:48:55.125211+00'),
	('10621bbb-5051-413a-b6c6-23711b075eb6', 'bc872a06-d729-4ee9-bf13-c5cde967d9db', 'cf', 68.61, NULL, '2026-01-09 09:48:55.125211+00'),
	('b6db3755-e7b7-46f3-be87-37cada61e7ed', 'dc197278-cc41-4b25-af7b-d426ad98c469', 'ss', 70.67, NULL, '2026-01-09 09:48:55.125211+00'),
	('b2fd258f-f3bc-4bf1-b023-9e3886745b0c', 'd345a0e0-906b-4371-873c-e2e864c27e60', 'ss', 70.67, NULL, '2026-01-09 09:48:55.125211+00'),
	('52d64068-ba7c-42b8-9f2e-609b970d6042', 'bc872a06-d729-4ee9-bf13-c5cde967d9db', 'ss', 70.67, NULL, '2026-01-09 09:48:55.125211+00'),
	('8d995e95-7ac1-4472-8bfb-d6c194b63513', 'dc197278-cc41-4b25-af7b-d426ad98c469', 'dbr', 74.2, NULL, '2026-01-09 09:48:55.125211+00'),
	('d0683871-7067-4cc8-bd70-80f0e3c72f6b', 'd345a0e0-906b-4371-873c-e2e864c27e60', 'dbr', 74.2, NULL, '2026-01-09 09:48:55.125211+00'),
	('64c98d54-7900-4e86-8627-d8cedef7af36', 'bc872a06-d729-4ee9-bf13-c5cde967d9db', 'dbr', 74.2, NULL, '2026-01-09 09:48:55.125211+00'),
	('fc1cc441-53a6-4f6c-a250-23abdf6591d8', 'dc197278-cc41-4b25-af7b-d426ad98c469', 'retailer', 81.62, NULL, '2026-01-09 09:48:55.125211+00'),
	('b04009fb-4f7c-4ef5-b797-1d4a5bf7af94', 'd345a0e0-906b-4371-873c-e2e864c27e60', 'retailer', 81.62, NULL, '2026-01-09 09:48:55.125211+00'),
	('d70552a0-03c0-4882-a57d-d124b63179a2', 'bc872a06-d729-4ee9-bf13-c5cde967d9db', 'retailer', 81.62, NULL, '2026-01-09 09:48:55.125211+00'),
	('cda9491d-5f67-4020-8fad-521190daea4e', '7c906524-2a8d-4cc6-95f9-2460164954a8', 'cf', 85.76, NULL, '2026-01-09 09:48:55.125211+00'),
	('54334d26-b549-4bed-96ed-3b2fca8d2c15', '70edaed4-0912-4394-a851-96dfdc3cb08b', 'cf', 85.76, NULL, '2026-01-09 09:48:55.125211+00'),
	('e5379101-2970-4e6e-a148-0d8449f76448', 'aee33dda-2d89-46f7-b98a-aafe93818cbb', 'cf', 85.76, NULL, '2026-01-09 09:48:55.125211+00'),
	('4af3c1ff-9b52-4690-b7a5-e009a571434c', '7c906524-2a8d-4cc6-95f9-2460164954a8', 'ss', 88.33, NULL, '2026-01-09 09:48:55.125211+00'),
	('3d4206ee-0c85-4f67-9848-f75ac345b3d3', '70edaed4-0912-4394-a851-96dfdc3cb08b', 'ss', 88.33, NULL, '2026-01-09 09:48:55.125211+00'),
	('1b674837-8fdf-4d3c-a15d-ce3a0ba4f8bf', 'aee33dda-2d89-46f7-b98a-aafe93818cbb', 'ss', 88.33, NULL, '2026-01-09 09:48:55.125211+00'),
	('95f4fb03-2379-477e-b2c7-2cf150a0033f', '7c906524-2a8d-4cc6-95f9-2460164954a8', 'dbr', 92.75, NULL, '2026-01-09 09:48:55.125211+00'),
	('662993f6-ace7-4ed1-80bc-a9ef2e889745', '70edaed4-0912-4394-a851-96dfdc3cb08b', 'dbr', 92.75, NULL, '2026-01-09 09:48:55.125211+00'),
	('917a2ec8-3e69-4186-a83b-7ba577e7340e', 'aee33dda-2d89-46f7-b98a-aafe93818cbb', 'dbr', 92.75, NULL, '2026-01-09 09:48:55.125211+00'),
	('5879b184-cb2b-48f5-94be-e11974bcf29e', '7c906524-2a8d-4cc6-95f9-2460164954a8', 'retailer', 102.02, NULL, '2026-01-09 09:48:55.125211+00'),
	('fde2ed9c-ac2b-485e-a464-6c2a001476b0', '70edaed4-0912-4394-a851-96dfdc3cb08b', 'retailer', 102.02, NULL, '2026-01-09 09:48:55.125211+00'),
	('f6e6d7b1-d044-4ea9-a74e-cb96f8626ef8', 'aee33dda-2d89-46f7-b98a-aafe93818cbb', 'retailer', 102.02, NULL, '2026-01-09 09:48:55.125211+00'),
	('8665d57d-6db1-4332-a476-c25ce8f04b26', 'bad68e1c-4bc3-4a38-9dcf-5a8dafe17f15', 'cf', 85.76, NULL, '2026-01-09 09:48:55.125211+00'),
	('d61ce10a-5f20-4165-8e8f-585261cea1f2', '498da4a3-19e2-48ae-9cb2-15c6d7838d5a', 'cf', 85.76, NULL, '2026-01-09 09:48:55.125211+00'),
	('6bf3e4dd-fbde-4dec-b797-52347da77843', 'c1d35519-f38d-48e3-9862-9a4d7574d9a6', 'cf', 85.76, NULL, '2026-01-09 09:48:55.125211+00'),
	('afc493de-c311-4b4d-9243-ac5044f9dffc', 'bad68e1c-4bc3-4a38-9dcf-5a8dafe17f15', 'ss', 88.33, NULL, '2026-01-09 09:48:55.125211+00'),
	('172c26e3-c1cb-446f-80e2-b9f6ea51d723', '498da4a3-19e2-48ae-9cb2-15c6d7838d5a', 'ss', 88.33, NULL, '2026-01-09 09:48:55.125211+00'),
	('3381aa9e-4e7c-46da-a2a9-ba7ff8bd0da0', 'c1d35519-f38d-48e3-9862-9a4d7574d9a6', 'ss', 88.33, NULL, '2026-01-09 09:48:55.125211+00'),
	('d8cf70b4-f86c-43a5-bebf-780086d18cc7', 'bad68e1c-4bc3-4a38-9dcf-5a8dafe17f15', 'dbr', 92.75, NULL, '2026-01-09 09:48:55.125211+00'),
	('5f6bf2ba-bb4d-4f1e-abdb-c93cf832902d', '498da4a3-19e2-48ae-9cb2-15c6d7838d5a', 'dbr', 92.75, NULL, '2026-01-09 09:48:55.125211+00'),
	('014026cb-a14e-45f9-9fd3-fae07ee1fe64', 'c1d35519-f38d-48e3-9862-9a4d7574d9a6', 'dbr', 92.75, NULL, '2026-01-09 09:48:55.125211+00'),
	('b4ddb236-5abc-48ea-8bd2-1a300acb1a51', 'bad68e1c-4bc3-4a38-9dcf-5a8dafe17f15', 'retailer', 102.02, NULL, '2026-01-09 09:48:55.125211+00'),
	('f8ce75b2-5616-415a-8880-60df269ffead', '498da4a3-19e2-48ae-9cb2-15c6d7838d5a', 'retailer', 102.02, NULL, '2026-01-09 09:48:55.125211+00'),
	('eb002d15-aa5b-4519-b3a6-6a6c235f46ad', 'c1d35519-f38d-48e3-9862-9a4d7574d9a6', 'retailer', 102.02, NULL, '2026-01-09 09:48:55.125211+00'),
	('5514f21e-6d93-4937-a482-2ab0fcf4fccd', 'de8df13d-6bc3-4a58-9da2-87e2f3e4d1cc', 'cf', 85.76, NULL, '2026-01-09 09:48:55.125211+00'),
	('64cda210-0b88-4d4d-be25-452576970e01', '1216ef78-e2a6-4983-ad14-ed6b6a150650', 'cf', 85.76, NULL, '2026-01-09 09:48:55.125211+00'),
	('93c45ab7-31a7-43c0-b272-dcd240be1725', 'ad73e35a-8b24-4090-b345-b21501981b79', 'cf', 85.76, NULL, '2026-01-09 09:48:55.125211+00'),
	('0974f4ff-09fd-412f-8662-5a090221e3a3', 'de8df13d-6bc3-4a58-9da2-87e2f3e4d1cc', 'ss', 88.33, NULL, '2026-01-09 09:48:55.125211+00'),
	('a2396a8f-4173-4849-84b0-618ec4afaa4b', '1216ef78-e2a6-4983-ad14-ed6b6a150650', 'ss', 88.33, NULL, '2026-01-09 09:48:55.125211+00'),
	('04b0dfa3-726a-49e6-986f-296a881150c5', 'ad73e35a-8b24-4090-b345-b21501981b79', 'ss', 88.33, NULL, '2026-01-09 09:48:55.125211+00'),
	('500e15ab-6519-4011-8a86-58ef1d3ea0d7', 'de8df13d-6bc3-4a58-9da2-87e2f3e4d1cc', 'dbr', 92.75, NULL, '2026-01-09 09:48:55.125211+00'),
	('05474c44-414b-4e93-90c1-2d1677428ef3', '1216ef78-e2a6-4983-ad14-ed6b6a150650', 'dbr', 92.75, NULL, '2026-01-09 09:48:55.125211+00'),
	('012116c2-317b-490c-8bc0-3817aa7bdc27', 'ad73e35a-8b24-4090-b345-b21501981b79', 'dbr', 92.75, NULL, '2026-01-09 09:48:55.125211+00'),
	('8e304c78-45b0-4172-84de-8e2eefcbaef1', 'de8df13d-6bc3-4a58-9da2-87e2f3e4d1cc', 'retailer', 102.02, NULL, '2026-01-09 09:48:55.125211+00'),
	('e2747781-49f0-459e-adfc-2655c5fd69d8', '1216ef78-e2a6-4983-ad14-ed6b6a150650', 'retailer', 102.02, NULL, '2026-01-09 09:48:55.125211+00'),
	('8e554ffb-8736-4051-bfec-3ad4428386f2', 'ad73e35a-8b24-4090-b345-b21501981b79', 'retailer', 102.02, NULL, '2026-01-09 09:48:55.125211+00'),
	('51c8c8c2-a7ef-4cad-8d16-02bf4e8f32ef', '948c530b-0bc1-4df6-b926-3e0ef29945f5', 'cf', 85.76, NULL, '2026-01-09 09:48:55.125211+00'),
	('086bae7e-7495-4447-9475-49446961c166', '5de270ad-787d-4058-8fc4-496f3e431092', 'cf', 85.76, NULL, '2026-01-09 09:48:55.125211+00'),
	('0d906abd-006c-44e5-b64b-4547962120a9', '68543658-79d2-4131-b45f-dcf771108842', 'cf', 85.76, NULL, '2026-01-09 09:48:55.125211+00'),
	('891a28b5-4135-4d60-8b0f-72160559ef33', '948c530b-0bc1-4df6-b926-3e0ef29945f5', 'ss', 88.33, NULL, '2026-01-09 09:48:55.125211+00'),
	('35ac6881-e6f0-46b3-a7df-243af6a9dea8', '5de270ad-787d-4058-8fc4-496f3e431092', 'ss', 88.33, NULL, '2026-01-09 09:48:55.125211+00'),
	('69b6306d-4bbc-469a-b7bc-e47c189bfa27', '68543658-79d2-4131-b45f-dcf771108842', 'ss', 88.33, NULL, '2026-01-09 09:48:55.125211+00'),
	('0936c72b-0970-40d2-a51a-dab8a007abb6', '948c530b-0bc1-4df6-b926-3e0ef29945f5', 'dbr', 92.75, NULL, '2026-01-09 09:48:55.125211+00'),
	('e8bc4871-0610-48a5-9a2b-c7bfba596b17', '5de270ad-787d-4058-8fc4-496f3e431092', 'dbr', 92.75, NULL, '2026-01-09 09:48:55.125211+00'),
	('3fac5820-997d-4282-bd86-d29f0f8a7f24', '68543658-79d2-4131-b45f-dcf771108842', 'dbr', 92.75, NULL, '2026-01-09 09:48:55.125211+00'),
	('286658de-0aba-47cc-a633-38518f8e2808', '948c530b-0bc1-4df6-b926-3e0ef29945f5', 'retailer', 102.02, NULL, '2026-01-09 09:48:55.125211+00'),
	('44a9f68e-b143-468c-a1ea-5fd3c7727502', '5de270ad-787d-4058-8fc4-496f3e431092', 'retailer', 102.02, NULL, '2026-01-09 09:48:55.125211+00'),
	('90518c59-feb2-4b69-90f6-44c2f6dee419', '68543658-79d2-4131-b45f-dcf771108842', 'retailer', 102.02, NULL, '2026-01-09 09:48:55.125211+00'),
	('41d2f0ab-0bb2-4980-ae5e-bd42df56487c', 'ce8716c2-a909-4a8e-93e8-80e6985d1c92', 'cf', 85.76, NULL, '2026-01-09 09:48:55.125211+00'),
	('4d6cefb4-2c0f-486f-ac59-2a215bbbbf0b', 'd43bca51-0642-44aa-912f-6a0337d85f8f', 'cf', 85.76, NULL, '2026-01-09 09:48:55.125211+00'),
	('f064b845-aa06-43c3-9ead-9ce64598358e', '081b6a94-2d1a-40ca-adea-e43da15eda52', 'cf', 85.76, NULL, '2026-01-09 09:48:55.125211+00'),
	('ac0a0383-7856-41dd-93c7-74553bd5cf5d', 'ce8716c2-a909-4a8e-93e8-80e6985d1c92', 'ss', 88.33, NULL, '2026-01-09 09:48:55.125211+00'),
	('7c03f3f9-9a69-49ab-9f4a-14c0a135d6b5', 'd43bca51-0642-44aa-912f-6a0337d85f8f', 'ss', 88.33, NULL, '2026-01-09 09:48:55.125211+00'),
	('3b97ad41-ec0c-4f9c-8b75-e3a6004112ea', '081b6a94-2d1a-40ca-adea-e43da15eda52', 'ss', 88.33, NULL, '2026-01-09 09:48:55.125211+00'),
	('4296c63f-670a-42ee-b540-8522fb484d54', 'ce8716c2-a909-4a8e-93e8-80e6985d1c92', 'dbr', 92.75, NULL, '2026-01-09 09:48:55.125211+00'),
	('3ae34d3b-715f-4cdb-9743-4047d27833a5', 'd43bca51-0642-44aa-912f-6a0337d85f8f', 'dbr', 92.75, NULL, '2026-01-09 09:48:55.125211+00'),
	('aadd9fe5-101d-4c60-aac1-c534572ce821', '081b6a94-2d1a-40ca-adea-e43da15eda52', 'dbr', 92.75, NULL, '2026-01-09 09:48:55.125211+00'),
	('c0297afb-1f4f-494f-a30d-2f2913b90e32', 'ce8716c2-a909-4a8e-93e8-80e6985d1c92', 'retailer', 102.02, NULL, '2026-01-09 09:48:55.125211+00'),
	('7524849e-d665-4493-9b56-eccc21ad3652', 'd43bca51-0642-44aa-912f-6a0337d85f8f', 'retailer', 102.02, NULL, '2026-01-09 09:48:55.125211+00'),
	('ad5fd6d7-0dba-401e-8f6f-893b2ac4f989', '081b6a94-2d1a-40ca-adea-e43da15eda52', 'retailer', 102.02, NULL, '2026-01-09 09:48:55.125211+00'),
	('34ad64b4-883b-4ac7-b930-07cc66465e42', '183e43d3-2117-4d30-9022-f0f2fc993c3c', 'cf', 85.76, NULL, '2026-01-09 09:48:55.125211+00'),
	('da140a25-c2c3-4d54-96d1-d6d48933177f', '65ec0422-b005-4aa1-bd99-24e8f38d171c', 'cf', 85.76, NULL, '2026-01-09 09:48:55.125211+00'),
	('41eca164-af26-4347-a825-7f25f2547d28', '07f77c76-cae9-422b-b884-2596d8951e8f', 'cf', 85.76, NULL, '2026-01-09 09:48:55.125211+00'),
	('7e64b8df-7f95-44c5-a4c4-7f8a82acc35b', '183e43d3-2117-4d30-9022-f0f2fc993c3c', 'ss', 88.33, NULL, '2026-01-09 09:48:55.125211+00'),
	('7f03f424-5258-44f4-b6ef-6b6ee773c907', '65ec0422-b005-4aa1-bd99-24e8f38d171c', 'ss', 88.33, NULL, '2026-01-09 09:48:55.125211+00'),
	('d08842c4-7222-40f0-9bc6-6218f2a25f19', '07f77c76-cae9-422b-b884-2596d8951e8f', 'ss', 88.33, NULL, '2026-01-09 09:48:55.125211+00'),
	('73938b62-ff8a-415a-ac62-2e5b5dcd1937', '183e43d3-2117-4d30-9022-f0f2fc993c3c', 'dbr', 92.75, NULL, '2026-01-09 09:48:55.125211+00'),
	('24662653-c9b4-4366-997e-6903e966437f', '65ec0422-b005-4aa1-bd99-24e8f38d171c', 'dbr', 92.75, NULL, '2026-01-09 09:48:55.125211+00'),
	('1362a5c0-1a5d-45b8-87ad-44a1dcd99cf2', '07f77c76-cae9-422b-b884-2596d8951e8f', 'dbr', 92.75, NULL, '2026-01-09 09:48:55.125211+00'),
	('d21f79ea-51cd-427c-9dc1-407cba4a0107', '183e43d3-2117-4d30-9022-f0f2fc993c3c', 'retailer', 102.02, NULL, '2026-01-09 09:48:55.125211+00'),
	('6dd9eff1-2b18-46ec-bcba-124f85322078', '65ec0422-b005-4aa1-bd99-24e8f38d171c', 'retailer', 102.02, NULL, '2026-01-09 09:48:55.125211+00'),
	('98338875-6860-471d-95e2-dea6881a7476', '07f77c76-cae9-422b-b884-2596d8951e8f', 'retailer', 102.02, NULL, '2026-01-09 09:48:55.125211+00'),
	('7139c311-6bb5-474e-b0f5-23ce4fcb2994', 'd5b410cd-d301-4ac8-a0bc-34bc80536d5d', 'cf', 85.76, NULL, '2026-01-09 09:48:55.125211+00'),
	('bca7bb29-1b47-4f7f-a035-1564926cd85b', '76c9cfd8-6c25-4a28-8f7e-a48df5c54d16', 'cf', 85.76, NULL, '2026-01-09 09:48:55.125211+00'),
	('e7892ced-0ff0-4ee2-b872-63ca968d1c97', '0bf75f1a-790b-44f7-b33e-8fad429348f4', 'cf', 85.76, NULL, '2026-01-09 09:48:55.125211+00'),
	('5fb15032-f244-42c6-a2e7-02853021c6eb', 'd5b410cd-d301-4ac8-a0bc-34bc80536d5d', 'ss', 88.33, NULL, '2026-01-09 09:48:55.125211+00'),
	('0f2b659a-fd3b-4fe2-b9e0-1e61c1c7f213', '76c9cfd8-6c25-4a28-8f7e-a48df5c54d16', 'ss', 88.33, NULL, '2026-01-09 09:48:55.125211+00'),
	('e4481ea9-f095-42a1-9e4a-0138b1abbaef', '0bf75f1a-790b-44f7-b33e-8fad429348f4', 'ss', 88.33, NULL, '2026-01-09 09:48:55.125211+00'),
	('3980f40e-8313-4031-b044-6ffdffcb565b', 'd5b410cd-d301-4ac8-a0bc-34bc80536d5d', 'dbr', 92.75, NULL, '2026-01-09 09:48:55.125211+00'),
	('ad8d8dd7-4f09-4741-93ec-cb13ea8efdc8', '76c9cfd8-6c25-4a28-8f7e-a48df5c54d16', 'dbr', 92.75, NULL, '2026-01-09 09:48:55.125211+00'),
	('e8fe0bf1-393f-46d8-8921-78a911b79cb9', '0bf75f1a-790b-44f7-b33e-8fad429348f4', 'dbr', 92.75, NULL, '2026-01-09 09:48:55.125211+00'),
	('22ec7e14-2fe1-4b29-a607-1ecad36f3fa5', 'd5b410cd-d301-4ac8-a0bc-34bc80536d5d', 'retailer', 102.02, NULL, '2026-01-09 09:48:55.125211+00'),
	('3e79b6d0-b146-458f-8021-2cebcaef1f5b', '76c9cfd8-6c25-4a28-8f7e-a48df5c54d16', 'retailer', 102.02, NULL, '2026-01-09 09:48:55.125211+00'),
	('89a28c89-47b0-4fd3-a9aa-49a171b2c6a4', '0bf75f1a-790b-44f7-b33e-8fad429348f4', 'retailer', 102.02, NULL, '2026-01-09 09:48:55.125211+00'),
	('3475c378-29be-402b-8cc5-c9e196b2e464', '4004b845-de11-40bc-9027-2bdb5fac02d9', 'cf', 91.48, NULL, '2026-01-09 09:48:55.125211+00'),
	('20498995-fd90-42d2-af6d-330d1733c8c5', 'fc3cad0e-c971-4322-ae6b-b869d67fb11d', 'cf', 91.48, NULL, '2026-01-09 09:48:55.125211+00'),
	('8d99536a-780c-46cb-b76b-ed1bbbbdfb37', '8aca9b89-40e3-44ac-ba8b-ca1a4b5f814b', 'cf', 91.48, NULL, '2026-01-09 09:48:55.125211+00'),
	('9748a672-42f2-474f-bbc1-c6c9e8096f7a', '4004b845-de11-40bc-9027-2bdb5fac02d9', 'ss', 94.22, NULL, '2026-01-09 09:48:55.125211+00'),
	('030b287d-ce10-4f1d-955b-4418bdc5481b', 'fc3cad0e-c971-4322-ae6b-b869d67fb11d', 'ss', 94.22, NULL, '2026-01-09 09:48:55.125211+00'),
	('124d35ac-4b0e-466b-82f4-0b7dc0d3f80d', '8aca9b89-40e3-44ac-ba8b-ca1a4b5f814b', 'ss', 94.22, NULL, '2026-01-09 09:48:55.125211+00'),
	('5d3e3d2f-60c5-4c26-8aef-51865ee6664c', '4004b845-de11-40bc-9027-2bdb5fac02d9', 'dbr', 98.94, NULL, '2026-01-09 09:48:55.125211+00'),
	('a2a480a4-3da7-43f0-809c-86e7f6e6df6d', 'fc3cad0e-c971-4322-ae6b-b869d67fb11d', 'dbr', 98.94, NULL, '2026-01-09 09:48:55.125211+00'),
	('3f082f96-2cec-4dd0-986c-cc90df78585b', '8aca9b89-40e3-44ac-ba8b-ca1a4b5f814b', 'dbr', 98.94, NULL, '2026-01-09 09:48:55.125211+00'),
	('8d1f6f4b-6d66-4bab-aa58-756a659b4272', '4004b845-de11-40bc-9027-2bdb5fac02d9', 'retailer', 108.83, NULL, '2026-01-09 09:48:55.125211+00'),
	('ad6ce738-8ced-45e3-94c1-36c23a3e184a', 'fc3cad0e-c971-4322-ae6b-b869d67fb11d', 'retailer', 108.83, NULL, '2026-01-09 09:48:55.125211+00'),
	('2190a647-90af-41cf-969f-e37fe62ac562', '8aca9b89-40e3-44ac-ba8b-ca1a4b5f814b', 'retailer', 108.83, NULL, '2026-01-09 09:48:55.125211+00'),
	('976b46ab-0b81-47b7-8251-427f8fd7c398', '82583c90-bc71-42ef-a197-6b9a5173bcbd', 'cf', 91.48, NULL, '2026-01-09 09:48:55.125211+00'),
	('db85fe76-e4bf-429b-9bdb-17930f61ad60', '590d8055-9a3e-4084-801e-9b467d708e06', 'cf', 91.48, NULL, '2026-01-09 09:48:55.125211+00'),
	('3c6ee75d-f7fa-40d5-bd85-777904600490', '9dee8e32-2480-423e-a7c4-a8ec65778fd1', 'cf', 91.48, NULL, '2026-01-09 09:48:55.125211+00'),
	('b81302e3-36eb-42a5-b7be-b186f8816ec0', '82583c90-bc71-42ef-a197-6b9a5173bcbd', 'ss', 94.22, NULL, '2026-01-09 09:48:55.125211+00'),
	('8194b697-7f3b-4d5b-a89d-84b8db5300a7', '590d8055-9a3e-4084-801e-9b467d708e06', 'ss', 94.22, NULL, '2026-01-09 09:48:55.125211+00'),
	('6c110bdf-3679-4f33-937e-a41a02b0f5e9', '9dee8e32-2480-423e-a7c4-a8ec65778fd1', 'ss', 94.22, NULL, '2026-01-09 09:48:55.125211+00'),
	('6dede959-bef4-4919-b4c3-28fd34debea0', '82583c90-bc71-42ef-a197-6b9a5173bcbd', 'dbr', 98.94, NULL, '2026-01-09 09:48:55.125211+00'),
	('6c0ab4bc-4e69-4448-8c9b-7bf4098e4595', '590d8055-9a3e-4084-801e-9b467d708e06', 'dbr', 98.94, NULL, '2026-01-09 09:48:55.125211+00'),
	('2dca1d03-4277-40fb-8be7-c2cde957cf17', '9dee8e32-2480-423e-a7c4-a8ec65778fd1', 'dbr', 98.94, NULL, '2026-01-09 09:48:55.125211+00'),
	('872775fa-5575-46a5-81f8-45e56206df28', '82583c90-bc71-42ef-a197-6b9a5173bcbd', 'retailer', 108.83, NULL, '2026-01-09 09:48:55.125211+00'),
	('9b2b05b0-36df-4dcf-8e79-26c1e1f92f1f', '590d8055-9a3e-4084-801e-9b467d708e06', 'retailer', 108.83, NULL, '2026-01-09 09:48:55.125211+00'),
	('67bb9aa1-2c67-4744-bbe1-3a751bec3a74', '9dee8e32-2480-423e-a7c4-a8ec65778fd1', 'retailer', 108.83, NULL, '2026-01-09 09:48:55.125211+00'),
	('c04fb324-82b0-4387-a7be-c8386d1ab9d3', '4d482c38-5e04-4075-acf5-d3ca316a194f', 'cf', 102.92, NULL, '2026-01-09 09:48:55.125211+00'),
	('e609df28-d36e-4847-b3b0-51de28d9f39f', 'dc2ca3ae-e214-46fb-b6f9-4cd646ec304e', 'cf', 102.92, NULL, '2026-01-09 09:48:55.125211+00'),
	('7ff16778-19cb-4ff8-aa9a-7a70bbdb9d01', '44bccef5-9438-4e3f-9bd5-b04453108094', 'cf', 102.92, NULL, '2026-01-09 09:48:55.125211+00'),
	('d0258965-c536-48e2-b790-50b16a32f14b', '4d482c38-5e04-4075-acf5-d3ca316a194f', 'ss', 106.01, NULL, '2026-01-09 09:48:55.125211+00'),
	('1c0c4b81-83e0-4521-bd57-9ccfdd8bd4a2', 'dc2ca3ae-e214-46fb-b6f9-4cd646ec304e', 'ss', 106.01, NULL, '2026-01-09 09:48:55.125211+00'),
	('c701e4dc-f69d-4a19-940c-c50cb499390b', '44bccef5-9438-4e3f-9bd5-b04453108094', 'ss', 106.01, NULL, '2026-01-09 09:48:55.125211+00'),
	('e604b400-b571-466d-9814-1eccb9deaa6c', '4d482c38-5e04-4075-acf5-d3ca316a194f', 'dbr', 111.31, NULL, '2026-01-09 09:48:55.125211+00'),
	('107ca071-cec3-4284-968e-ba88bcf52ba7', 'dc2ca3ae-e214-46fb-b6f9-4cd646ec304e', 'dbr', 111.31, NULL, '2026-01-09 09:48:55.125211+00'),
	('47770785-b764-4cbb-82d4-9e2da4f5216b', '44bccef5-9438-4e3f-9bd5-b04453108094', 'dbr', 111.31, NULL, '2026-01-09 09:48:55.125211+00'),
	('9d6e310b-5739-414f-9fbb-e05e5a3ee2b0', '4d482c38-5e04-4075-acf5-d3ca316a194f', 'retailer', 122.44, NULL, '2026-01-09 09:48:55.125211+00'),
	('269e4f9f-6bf0-458a-8827-2404e91d825a', 'dc2ca3ae-e214-46fb-b6f9-4cd646ec304e', 'retailer', 122.44, NULL, '2026-01-09 09:48:55.125211+00'),
	('1f9b4ff2-f772-4d84-87b0-699ee12a3507', '44bccef5-9438-4e3f-9bd5-b04453108094', 'retailer', 122.44, NULL, '2026-01-09 09:48:55.125211+00'),
	('63e17ad9-d007-48ec-9cc4-f85931e4f323', '0234ed00-c6a5-49f5-afaa-1112ec59d201', 'cf', 114.35, NULL, '2026-01-09 09:48:55.125211+00'),
	('e7f7aa91-2505-4cc7-b393-6403e131830f', '31786777-ac89-4b44-91c6-066ec1d4f4f0', 'cf', 114.35, NULL, '2026-01-09 09:48:55.125211+00'),
	('611e2618-de18-4556-8c4a-ad20508f9459', '3b848266-cfb0-4d7a-97e6-53ce1c62d68b', 'cf', 114.35, NULL, '2026-01-09 09:48:55.125211+00'),
	('9981d00e-d58a-4620-bb7b-db2d04561ce2', '0234ed00-c6a5-49f5-afaa-1112ec59d201', 'ss', 117.78, NULL, '2026-01-09 09:48:55.125211+00'),
	('5e0e111e-d38f-48de-867f-af2377ba62b3', '31786777-ac89-4b44-91c6-066ec1d4f4f0', 'ss', 117.78, NULL, '2026-01-09 09:48:55.125211+00'),
	('8e3fc8fc-891c-487f-9ee6-3e76362c2233', '3b848266-cfb0-4d7a-97e6-53ce1c62d68b', 'ss', 117.78, NULL, '2026-01-09 09:48:55.125211+00'),
	('39dc969a-643c-4f60-80ce-c6af080b0bfa', '0234ed00-c6a5-49f5-afaa-1112ec59d201', 'dbr', 123.67, NULL, '2026-01-09 09:48:55.125211+00'),
	('051a568d-940f-4c48-92cb-992b07bea8c9', '31786777-ac89-4b44-91c6-066ec1d4f4f0', 'dbr', 123.67, NULL, '2026-01-09 09:48:55.125211+00'),
	('685edc57-dd28-4f83-afa2-2f8d718ab0f5', '3b848266-cfb0-4d7a-97e6-53ce1c62d68b', 'dbr', 123.67, NULL, '2026-01-09 09:48:55.125211+00'),
	('b3e387ca-fc8f-4740-b940-b25c0b3d5282', '0234ed00-c6a5-49f5-afaa-1112ec59d201', 'retailer', 136.04, NULL, '2026-01-09 09:48:55.125211+00'),
	('b2fe4d76-f130-4819-b4bc-ae1d95741781', '31786777-ac89-4b44-91c6-066ec1d4f4f0', 'retailer', 136.04, NULL, '2026-01-09 09:48:55.125211+00'),
	('449fb3e5-8cf6-4a66-8cc7-c8955dad7bbd', '3b848266-cfb0-4d7a-97e6-53ce1c62d68b', 'retailer', 136.04, NULL, '2026-01-09 09:48:55.125211+00'),
	('8c7761a5-b3b0-432d-90b3-d85090532eee', '28528c01-8da5-4ecf-9ac0-76a25212432b', 'cf', 114.35, NULL, '2026-01-09 09:48:55.125211+00'),
	('2088e214-6d95-42ab-80d3-f93b4b19e5ae', 'ec4931ef-8373-40a1-a5fe-50e8ab389e53', 'cf', 114.35, NULL, '2026-01-09 09:48:55.125211+00'),
	('dab9c9e1-dbea-4ad9-8e65-68ee7c6b8585', '54539192-8fb9-48b9-8915-b2909e0317bc', 'cf', 114.35, NULL, '2026-01-09 09:48:55.125211+00'),
	('01e670f7-79d3-4295-ad64-b8500f2d10cc', '28528c01-8da5-4ecf-9ac0-76a25212432b', 'ss', 117.78, NULL, '2026-01-09 09:48:55.125211+00'),
	('404c3401-a32a-428d-a7f0-5622be67cb07', 'ec4931ef-8373-40a1-a5fe-50e8ab389e53', 'ss', 117.78, NULL, '2026-01-09 09:48:55.125211+00'),
	('03804b29-7456-4989-bbbb-aae1ca0ffa60', '54539192-8fb9-48b9-8915-b2909e0317bc', 'ss', 117.78, NULL, '2026-01-09 09:48:55.125211+00'),
	('06d25c3c-7cb7-49f3-934d-64022b7ea6a8', '28528c01-8da5-4ecf-9ac0-76a25212432b', 'dbr', 123.67, NULL, '2026-01-09 09:48:55.125211+00'),
	('ca03d08c-cad4-4156-9820-86a1f9e0b35b', 'ec4931ef-8373-40a1-a5fe-50e8ab389e53', 'dbr', 123.67, NULL, '2026-01-09 09:48:55.125211+00'),
	('560054ba-f8f1-4e5e-b671-a14f2f6a9a00', '54539192-8fb9-48b9-8915-b2909e0317bc', 'dbr', 123.67, NULL, '2026-01-09 09:48:55.125211+00'),
	('68afe7a8-eb79-4c5c-b551-c72d940750af', '28528c01-8da5-4ecf-9ac0-76a25212432b', 'retailer', 136.04, NULL, '2026-01-09 09:48:55.125211+00'),
	('34f48903-4b06-4b98-a413-f9b11d32ca54', 'ec4931ef-8373-40a1-a5fe-50e8ab389e53', 'retailer', 136.04, NULL, '2026-01-09 09:48:55.125211+00'),
	('4cc09778-1e10-405c-b1c6-211b6c25de8e', '54539192-8fb9-48b9-8915-b2909e0317bc', 'retailer', 136.04, NULL, '2026-01-09 09:48:55.125211+00'),
	('65be2930-a0c1-4942-9d1a-4604c58a33cd', '17d59e23-6489-4fab-80db-ded0e8a853fb', 'cf', 142.94, NULL, '2026-01-09 09:48:55.125211+00'),
	('3b876e80-eb0e-4a1c-a3b6-c14b6fcde1d8', '3079d728-1ce6-40ed-a0af-8c7e057c8e9b', 'cf', 142.94, NULL, '2026-01-09 09:48:55.125211+00'),
	('ba03d136-9d9e-4e40-b9ab-31cb8118eae8', 'abbc52d5-bddd-4c66-bc29-4fcd3ccf2431', 'cf', 142.94, NULL, '2026-01-09 09:48:55.125211+00'),
	('a45f1250-4b63-4b00-84e5-06d6b1d74d0f', '17d59e23-6489-4fab-80db-ded0e8a853fb', 'ss', 147.23, NULL, '2026-01-09 09:48:55.125211+00'),
	('65ba9aec-2f1b-47ae-94b4-d9d26351fb3f', '3079d728-1ce6-40ed-a0af-8c7e057c8e9b', 'ss', 147.23, NULL, '2026-01-09 09:48:55.125211+00'),
	('0a4517db-a9eb-4a6b-97f6-da1c9227e3e6', 'abbc52d5-bddd-4c66-bc29-4fcd3ccf2431', 'ss', 147.23, NULL, '2026-01-09 09:48:55.125211+00'),
	('048fae78-490e-44da-8dc1-a5b920f5075c', '17d59e23-6489-4fab-80db-ded0e8a853fb', 'dbr', 154.59, NULL, '2026-01-09 09:48:55.125211+00'),
	('31d69f1e-e495-4eaf-88d5-404f05169566', '3079d728-1ce6-40ed-a0af-8c7e057c8e9b', 'dbr', 154.59, NULL, '2026-01-09 09:48:55.125211+00'),
	('447cd5a3-ca28-409d-8db2-407c9831203e', 'abbc52d5-bddd-4c66-bc29-4fcd3ccf2431', 'dbr', 154.59, NULL, '2026-01-09 09:48:55.125211+00'),
	('4285c99e-15c3-4bbf-9e2e-8899db287a39', '17d59e23-6489-4fab-80db-ded0e8a853fb', 'retailer', 170.05, NULL, '2026-01-09 09:48:55.125211+00'),
	('18c3feda-82fd-4357-a9a3-0df948df89f3', '3079d728-1ce6-40ed-a0af-8c7e057c8e9b', 'retailer', 170.05, NULL, '2026-01-09 09:48:55.125211+00'),
	('bb78dcaf-7c38-4b11-b5c1-39c6b82973e5', 'abbc52d5-bddd-4c66-bc29-4fcd3ccf2431', 'retailer', 170.05, NULL, '2026-01-09 09:48:55.125211+00'),
	('44587a5c-9380-4cbe-8fbd-0c3482dd2175', 'a215342f-383b-4aa2-8ce6-0d1b43a6b16e', 'cf', 142.94, NULL, '2026-01-09 09:48:55.125211+00'),
	('b45715a3-8940-4f54-9e1e-51d3b93c8bb3', 'd88e0231-df3a-4f40-aaf4-4858203a6837', 'cf', 142.94, NULL, '2026-01-09 09:48:55.125211+00'),
	('8ea34663-afcb-443f-9b3c-8698651e403e', 'f6defb86-655d-48da-8432-d772b94d8c7f', 'cf', 142.94, NULL, '2026-01-09 09:48:55.125211+00'),
	('75db827e-2c2b-4637-835f-8065cad4742a', 'a215342f-383b-4aa2-8ce6-0d1b43a6b16e', 'ss', 147.23, NULL, '2026-01-09 09:48:55.125211+00'),
	('73fbc6ba-cb40-4593-a031-9b62c0a34042', 'd88e0231-df3a-4f40-aaf4-4858203a6837', 'ss', 147.23, NULL, '2026-01-09 09:48:55.125211+00'),
	('139103fa-50b7-430b-9762-399331618a34', 'f6defb86-655d-48da-8432-d772b94d8c7f', 'ss', 147.23, NULL, '2026-01-09 09:48:55.125211+00'),
	('4960c0e4-7d62-4f5c-92c7-9ec55213575b', 'a215342f-383b-4aa2-8ce6-0d1b43a6b16e', 'dbr', 154.59, NULL, '2026-01-09 09:48:55.125211+00'),
	('9e4e66f6-3f15-4b68-82be-4ed99032d7cc', 'd88e0231-df3a-4f40-aaf4-4858203a6837', 'dbr', 154.59, NULL, '2026-01-09 09:48:55.125211+00'),
	('f5fb4880-f6ac-44b1-9f41-2aa367badd05', 'f6defb86-655d-48da-8432-d772b94d8c7f', 'dbr', 154.59, NULL, '2026-01-09 09:48:55.125211+00'),
	('01ee45af-4dc1-4583-ba28-e03fc4eb5860', 'a215342f-383b-4aa2-8ce6-0d1b43a6b16e', 'retailer', 170.05, NULL, '2026-01-09 09:48:55.125211+00'),
	('0e35c72c-255b-4a76-9456-bbfaaf57f978', 'd88e0231-df3a-4f40-aaf4-4858203a6837', 'retailer', 170.05, NULL, '2026-01-09 09:48:55.125211+00'),
	('dce1965a-b939-45cd-9aac-87e77e597d50', 'f6defb86-655d-48da-8432-d772b94d8c7f', 'retailer', 170.05, NULL, '2026-01-09 09:48:55.125211+00'),
	('262c920c-ca2f-4592-82fb-6deb727b8b0c', '1f53f8bd-9971-4fad-9cba-630279c159fe', 'cf', 4.48, NULL, '2026-01-09 09:59:30.227745+00'),
	('22935da5-60bd-4d5c-b238-0846350c4697', '831fb35f-c626-456b-b3a6-0b695935afea', 'cf', 4.48, NULL, '2026-01-09 09:59:30.227745+00'),
	('2be7e5ab-3cfb-4b06-8922-dd3079f3204d', '70ed203a-8ef1-4c51-96b1-ef27a819e4a8', 'cf', 4.48, NULL, '2026-01-09 09:59:30.227745+00'),
	('f809393b-7e11-4121-8dba-669a26c0336d', '1f53f8bd-9971-4fad-9cba-630279c159fe', 'ss', 4.75, NULL, '2026-01-09 09:59:30.227745+00'),
	('bf38cd15-1476-4626-be8d-c34242df4b58', '831fb35f-c626-456b-b3a6-0b695935afea', 'ss', 4.75, NULL, '2026-01-09 09:59:30.227745+00'),
	('1d058bfc-1813-4c88-afcb-12654fe3a64c', '70ed203a-8ef1-4c51-96b1-ef27a819e4a8', 'ss', 4.75, NULL, '2026-01-09 09:59:30.227745+00'),
	('8b1f20bf-519e-4c35-a882-1b97f0a23297', '1f53f8bd-9971-4fad-9cba-630279c159fe', 'dbr', 5.08, NULL, '2026-01-09 09:59:30.227745+00'),
	('40c0b7c4-7752-4151-a9e6-fd9c30ad6b10', '831fb35f-c626-456b-b3a6-0b695935afea', 'dbr', 5.08, NULL, '2026-01-09 09:59:30.227745+00'),
	('d8dd105a-23f1-4be1-99b4-19abcc41c640', '70ed203a-8ef1-4c51-96b1-ef27a819e4a8', 'dbr', 5.08, NULL, '2026-01-09 09:59:30.227745+00'),
	('cdb2a8f4-d06b-4e2c-9be3-cf0e6baed3ff', '1f53f8bd-9971-4fad-9cba-630279c159fe', 'retailer', 5.59, NULL, '2026-01-09 09:59:30.227745+00'),
	('ac824b10-c8f4-4d99-8403-0fec747c41e5', '831fb35f-c626-456b-b3a6-0b695935afea', 'retailer', 5.59, NULL, '2026-01-09 09:59:30.227745+00'),
	('31cd9a86-6d75-420c-9d80-3302678ba75c', '70ed203a-8ef1-4c51-96b1-ef27a819e4a8', 'retailer', 5.59, NULL, '2026-01-09 09:59:30.227745+00'),
	('0d7b675f-4294-4e27-8ef4-5d1185e34f72', '1ade6dbf-7a61-4cd9-b0ba-aab9cb940350', 'cf', 14.67, NULL, '2026-01-09 10:10:27.967463+00'),
	('b3a4f8a0-3af8-4d7b-853a-394c063caf83', '30195a86-4936-423d-a06a-a8a01088c987', 'cf', 14.67, NULL, '2026-01-09 10:10:27.967463+00'),
	('9294cbe4-91e5-4965-9783-1465b6665162', 'ccb40d70-ef06-4a5c-85d7-8ed113d3dbe6', 'cf', 14.67, NULL, '2026-01-09 10:10:27.967463+00'),
	('f5c34bf8-8971-4a38-a1cc-4d296249fdb8', '1ade6dbf-7a61-4cd9-b0ba-aab9cb940350', 'ss', 15.11, NULL, '2026-01-09 10:10:27.967463+00'),
	('3567a7ea-0d31-4d99-a9d7-2854fbe56575', '30195a86-4936-423d-a06a-a8a01088c987', 'ss', 15.11, NULL, '2026-01-09 10:10:27.967463+00'),
	('16373c24-750b-4085-834a-9a01c6fb1ef1', 'ccb40d70-ef06-4a5c-85d7-8ed113d3dbe6', 'ss', 15.11, NULL, '2026-01-09 10:10:27.967463+00'),
	('e0967545-eba0-4000-a6db-523fa6a58e9d', '1ade6dbf-7a61-4cd9-b0ba-aab9cb940350', 'dbr', 16.16, NULL, '2026-01-09 10:10:27.967463+00'),
	('3ceff1dc-9beb-4768-9bc2-86411c8337f8', '30195a86-4936-423d-a06a-a8a01088c987', 'dbr', 16.16, NULL, '2026-01-09 10:10:27.967463+00'),
	('382536ab-f5d8-4e12-83ff-cefbf83d050f', 'ccb40d70-ef06-4a5c-85d7-8ed113d3dbe6', 'dbr', 16.16, NULL, '2026-01-09 10:10:27.967463+00'),
	('5444ffe1-eabd-459e-a208-a9d308f0ba57', '1ade6dbf-7a61-4cd9-b0ba-aab9cb940350', 'retailer', 17.77, NULL, '2026-01-09 10:10:27.967463+00'),
	('64d1a8b4-33ae-4426-b25a-30ad45990200', '30195a86-4936-423d-a06a-a8a01088c987', 'retailer', 17.77, NULL, '2026-01-09 10:10:27.967463+00'),
	('3ca10df4-91ae-4f96-9be9-3848ae65ec74', 'ccb40d70-ef06-4a5c-85d7-8ed113d3dbe6', 'retailer', 17.77, NULL, '2026-01-09 10:10:27.967463+00'),
	('b63cb6b3-9f07-4ea6-90df-5e0b4dbbfa2e', 'c292a5f3-5c74-4ede-b2fc-8779a6ef40a8', 'cf', 111.88, NULL, '2026-01-09 10:23:32.441919+00'),
	('33d64dad-5871-4da3-aa91-7330ef37b95c', 'c292a5f3-5c74-4ede-b2fc-8779a6ef40a8', 'ss', 115.24, NULL, '2026-01-09 10:23:32.441919+00'),
	('27c5f761-c970-4d6b-a214-ac3294f58ad5', 'c292a5f3-5c74-4ede-b2fc-8779a6ef40a8', 'dbr', 121, NULL, '2026-01-09 10:23:32.441919+00'),
	('ec8b4604-8f01-451c-b3cc-9cfd6d834ba4', 'c292a5f3-5c74-4ede-b2fc-8779a6ef40a8', 'retailer', 135.52, NULL, '2026-01-09 10:23:32.441919+00'),
	('aeb15b0a-bac2-4012-bd64-49ed661a21dd', '89a118b9-a738-440c-9cc1-5490451932ac', 'cf', 111.88, NULL, '2026-01-09 10:23:32.441919+00'),
	('443c1e8c-8ca4-4d08-913f-56408e030199', '89a118b9-a738-440c-9cc1-5490451932ac', 'ss', 115.24, NULL, '2026-01-09 10:23:32.441919+00'),
	('46439b41-f163-4245-9620-038d8971b15f', '89a118b9-a738-440c-9cc1-5490451932ac', 'dbr', 121, NULL, '2026-01-09 10:23:32.441919+00'),
	('076fb959-0fac-4504-9f34-a037eeba6e4f', '89a118b9-a738-440c-9cc1-5490451932ac', 'retailer', 135.52, NULL, '2026-01-09 10:23:32.441919+00'),
	('15d19d18-bc6d-426c-9a97-05dada869281', '5d0a2f1e-d881-4138-b9da-faa76d11db67', 'cf', 111.88, NULL, '2026-01-09 10:23:32.441919+00'),
	('113c5142-4e9c-4f5c-b389-e3b8abbfc7cb', '5d0a2f1e-d881-4138-b9da-faa76d11db67', 'ss', 115.24, NULL, '2026-01-09 10:23:32.441919+00'),
	('c6c49471-22cc-4230-ac75-e3cc251a9a27', '5d0a2f1e-d881-4138-b9da-faa76d11db67', 'dbr', 121, NULL, '2026-01-09 10:23:32.441919+00'),
	('b4e2dbce-5681-4712-8271-638bc6413e3c', '5d0a2f1e-d881-4138-b9da-faa76d11db67', 'retailer', 135.52, NULL, '2026-01-09 10:23:32.441919+00'),
	('164a64f9-feef-4e74-85d5-d3f5195d63f5', 'f6ab124d-e50b-4737-b6dd-b9be22dfd102', 'cf', 111.88, NULL, '2026-01-09 10:23:32.441919+00'),
	('39033a6f-2756-4332-bad5-70bedc276603', 'f6ab124d-e50b-4737-b6dd-b9be22dfd102', 'ss', 115.24, NULL, '2026-01-09 10:23:32.441919+00'),
	('db851565-19be-4eef-830b-da41ef917174', 'f6ab124d-e50b-4737-b6dd-b9be22dfd102', 'dbr', 121, NULL, '2026-01-09 10:23:32.441919+00'),
	('7bed623d-c540-41af-abd0-e96f8e566aab', 'f6ab124d-e50b-4737-b6dd-b9be22dfd102', 'retailer', 135.52, NULL, '2026-01-09 10:23:32.441919+00'),
	('f3cb4f53-0e03-44b9-ab8c-94488c22e6b0', '805894da-c1a3-4d3b-9dff-e4c4f8d9f20e', 'cf', 111.88, NULL, '2026-01-09 10:23:32.441919+00'),
	('21d71d84-bc51-4ab4-b8e1-41d2f715d5f3', '805894da-c1a3-4d3b-9dff-e4c4f8d9f20e', 'ss', 115.24, NULL, '2026-01-09 10:23:32.441919+00'),
	('77d1669c-b1e2-4f44-b6fe-366f0b7556f2', '805894da-c1a3-4d3b-9dff-e4c4f8d9f20e', 'dbr', 121, NULL, '2026-01-09 10:23:32.441919+00'),
	('b7158cdf-5b12-4c41-9a72-0ab57b3b11fc', '805894da-c1a3-4d3b-9dff-e4c4f8d9f20e', 'retailer', 135.52, NULL, '2026-01-09 10:23:32.441919+00'),
	('27d141d4-e146-43ad-8b60-a00fb3e3c9c9', '36ea052a-fdfe-4210-a846-b72c509d9375', 'cf', 111.88, NULL, '2026-01-09 10:23:32.441919+00'),
	('b78f8724-94e7-41da-a0ae-62203f64307f', '36ea052a-fdfe-4210-a846-b72c509d9375', 'ss', 115.24, NULL, '2026-01-09 10:23:32.441919+00'),
	('dcb4f309-58a3-4568-b5df-895138bd8193', '36ea052a-fdfe-4210-a846-b72c509d9375', 'dbr', 121, NULL, '2026-01-09 10:23:32.441919+00'),
	('046168ce-44f6-4585-a598-f1a68892f26a', '36ea052a-fdfe-4210-a846-b72c509d9375', 'retailer', 135.52, NULL, '2026-01-09 10:23:32.441919+00'),
	('b8653f07-66c3-40aa-bf66-a97110cce842', 'be9976ca-66fa-428c-aaad-6ea95f421add', 'cf', 111.88, NULL, '2026-01-09 10:23:32.441919+00'),
	('9e1eb6f7-f8c8-42a2-8a63-39ebfa85a69c', 'be9976ca-66fa-428c-aaad-6ea95f421add', 'ss', 115.24, NULL, '2026-01-09 10:23:32.441919+00'),
	('3f649201-f85c-4462-a505-97496545ed47', 'be9976ca-66fa-428c-aaad-6ea95f421add', 'dbr', 121, NULL, '2026-01-09 10:23:32.441919+00'),
	('e813732b-abfa-469d-a6f6-175806bb7df4', 'be9976ca-66fa-428c-aaad-6ea95f421add', 'retailer', 135.52, NULL, '2026-01-09 10:23:32.441919+00'),
	('2474bcbc-c106-4f5d-9513-e4ac06650b54', 'e947046e-6e43-4e55-a474-cdbdc5fbc688', 'cf', 118, NULL, '2026-01-09 10:23:32.441919+00'),
	('81c457e9-cd52-4851-b4de-d7fdafa7ae77', 'e947046e-6e43-4e55-a474-cdbdc5fbc688', 'ss', 121.54, NULL, '2026-01-09 10:23:32.441919+00'),
	('c5ccfa18-f536-4a0d-aae8-4c9e42ead933', 'e947046e-6e43-4e55-a474-cdbdc5fbc688', 'dbr', 127.62, NULL, '2026-01-09 10:23:32.441919+00'),
	('a3563b82-143c-4787-98b9-5ce10f61b9c4', 'e947046e-6e43-4e55-a474-cdbdc5fbc688', 'retailer', 142.93, NULL, '2026-01-09 10:23:32.441919+00'),
	('3da4257b-e79f-43cb-9b16-baeb9d721c40', '9720b553-c90d-4020-b2e9-d7369c7ad308', 'cf', 118, NULL, '2026-01-09 10:23:32.441919+00'),
	('47653be5-eea5-4556-b300-8a9216c562a3', '9720b553-c90d-4020-b2e9-d7369c7ad308', 'ss', 121.54, NULL, '2026-01-09 10:23:32.441919+00'),
	('f362a1ff-4f1c-4ab1-81f8-95c344866282', '9720b553-c90d-4020-b2e9-d7369c7ad308', 'dbr', 127.62, NULL, '2026-01-09 10:23:32.441919+00'),
	('fa5f91e5-e24b-4b9a-b109-e4b278045321', '9720b553-c90d-4020-b2e9-d7369c7ad308', 'retailer', 142.93, NULL, '2026-01-09 10:23:32.441919+00'),
	('bd8f8a10-0ead-476b-a6ec-11a04a4bdd23', '6a7bc6fd-4504-4ca2-b281-580c4105320c', 'cf', 118, NULL, '2026-01-09 10:23:32.441919+00'),
	('552a9a8b-a9ac-4485-8f5e-5f3dbdbe7ab1', '6a7bc6fd-4504-4ca2-b281-580c4105320c', 'ss', 121.54, NULL, '2026-01-09 10:23:32.441919+00'),
	('07c012b7-7205-49fc-969f-909834e11d31', '6a7bc6fd-4504-4ca2-b281-580c4105320c', 'dbr', 127.62, NULL, '2026-01-09 10:23:32.441919+00'),
	('a587b67a-bb17-4722-862a-b29732a5f3f5', '6a7bc6fd-4504-4ca2-b281-580c4105320c', 'retailer', 142.93, NULL, '2026-01-09 10:23:32.441919+00'),
	('11215944-4aa4-41a0-9419-57828d091965', '7646963c-d2cf-4c05-84fc-b8b6f252fd7a', 'cf', 114.65, NULL, '2026-01-09 10:23:32.441919+00'),
	('dd24d645-69ee-491c-b86c-9625f2dccddf', '7646963c-d2cf-4c05-84fc-b8b6f252fd7a', 'ss', 118.09, NULL, '2026-01-09 10:23:32.441919+00'),
	('9fb31751-ddc2-4912-b060-53bfd0551758', '7646963c-d2cf-4c05-84fc-b8b6f252fd7a', 'dbr', 123.99, NULL, '2026-01-09 10:23:32.441919+00'),
	('dc188af2-5fa5-433c-8564-ab6c92996246', '7646963c-d2cf-4c05-84fc-b8b6f252fd7a', 'retailer', 138.87, NULL, '2026-01-09 10:23:32.441919+00'),
	('a18183ae-aded-417c-9989-fc047dc4af69', '8bc4337a-54e0-4074-b092-51a90298193a', 'cf', 165.11, NULL, '2026-01-09 10:23:32.441919+00'),
	('15c566b3-1c38-4763-a659-8210a62c1c35', '8bc4337a-54e0-4074-b092-51a90298193a', 'ss', 170.06, NULL, '2026-01-09 10:23:32.441919+00'),
	('d059fc17-e7c3-4320-9652-1d18386bb99a', '8bc4337a-54e0-4074-b092-51a90298193a', 'dbr', 178.57, NULL, '2026-01-09 10:23:32.441919+00'),
	('1bdfce82-3212-4679-a1e9-29a449fcf558', '8bc4337a-54e0-4074-b092-51a90298193a', 'retailer', 200, NULL, '2026-01-09 10:23:32.441919+00'),
	('7ffee63d-bc35-46f3-8827-45bf34048502', 'cdf23279-d008-4b9d-a56f-9d8980bfdb14', 'cf', 272.76, NULL, '2026-01-09 10:23:32.441919+00'),
	('0ddbe520-0917-4e21-ab48-4cbdec0c670a', 'cdf23279-d008-4b9d-a56f-9d8980bfdb14', 'ss', 280.94, NULL, '2026-01-09 10:23:32.441919+00'),
	('a5c7512a-2597-484a-b42e-7a28f2b1ec5e', 'cdf23279-d008-4b9d-a56f-9d8980bfdb14', 'dbr', 294.99, NULL, '2026-01-09 10:23:32.441919+00'),
	('f15a726b-5937-4605-a842-503d29be6e84', 'cdf23279-d008-4b9d-a56f-9d8980bfdb14', 'retailer', 330.39, NULL, '2026-01-09 10:23:32.441919+00'),
	('f24ea98a-8fa1-4ba2-9c46-eeaab6b8d8c9', 'f38beac6-3ed5-41ea-be7f-251f831e4fda', 'cf', 286.63, NULL, '2026-01-09 10:23:32.441919+00'),
	('a37bdfe2-beef-41f3-94f4-4d10127c9146', 'f38beac6-3ed5-41ea-be7f-251f831e4fda', 'ss', 295.23, NULL, '2026-01-09 10:23:32.441919+00'),
	('e039efde-68fb-409f-8e90-46e40adf3697', 'f38beac6-3ed5-41ea-be7f-251f831e4fda', 'dbr', 309.99, NULL, '2026-01-09 10:23:32.441919+00'),
	('3aef1d17-3097-4716-af1a-50d2d35ed053', 'f38beac6-3ed5-41ea-be7f-251f831e4fda', 'retailer', 347.19, NULL, '2026-01-09 10:23:32.441919+00'),
	('4e472657-867c-4d77-b4d5-13d6a774f704', '0a4322d4-391b-49cc-9496-bfbfde770f11', 'cf', 55.47, NULL, '2026-01-09 10:23:32.441919+00'),
	('ba9939ef-d033-4364-ba0e-747dc7d8586b', '0a4322d4-391b-49cc-9496-bfbfde770f11', 'ss', 57.13, NULL, '2026-01-09 10:23:32.441919+00'),
	('54656fcf-75d7-4f8b-95b4-b75b546fb508', '0a4322d4-391b-49cc-9496-bfbfde770f11', 'dbr', 59.99, NULL, '2026-01-09 10:23:32.441919+00'),
	('24642a91-ed5c-4696-890f-aae8d7e68d24', '0a4322d4-391b-49cc-9496-bfbfde770f11', 'retailer', 67.19, NULL, '2026-01-09 10:23:32.441919+00'),
	('6aa11e2d-285b-431c-a378-6f15fb94e940', '58086108-b847-4846-b8eb-478084cf5979', 'cf', 119.04, NULL, '2026-01-09 10:23:32.441919+00'),
	('57a07d32-ecec-43cc-9374-346febce910e', '58086108-b847-4846-b8eb-478084cf5979', 'ss', 122.61, NULL, '2026-01-09 10:23:32.441919+00'),
	('3737b741-51ec-4b05-a7f8-63dcb42ae023', '58086108-b847-4846-b8eb-478084cf5979', 'dbr', 128.74, NULL, '2026-01-09 10:23:32.441919+00'),
	('853739cc-5bae-4dc2-af1e-206d4958d86a', '58086108-b847-4846-b8eb-478084cf5979', 'retailer', 144.19, NULL, '2026-01-09 10:23:32.441919+00'),
	('b3b65df7-6d11-454c-bab7-7655f0ccc704', '2e04fd5d-fb9e-4e9a-ae38-3d287196eb42', 'cf', 119.04, NULL, '2026-01-09 10:23:32.441919+00'),
	('ac903237-6f83-48cf-9277-d5560883bfb6', '2e04fd5d-fb9e-4e9a-ae38-3d287196eb42', 'ss', 122.61, NULL, '2026-01-09 10:23:32.441919+00'),
	('fac5d292-a61e-47b7-8386-f4cc6db659e1', '2e04fd5d-fb9e-4e9a-ae38-3d287196eb42', 'dbr', 128.74, NULL, '2026-01-09 10:23:32.441919+00'),
	('6163c8d7-4cc3-4f02-b1e6-357a281e2fe5', '2e04fd5d-fb9e-4e9a-ae38-3d287196eb42', 'retailer', 144.19, NULL, '2026-01-09 10:23:32.441919+00'),
	('dc98a968-d805-4e9b-8b83-f8746732b15b', '1079464d-9dcc-4f55-9c54-a774811e00bd', 'cf', 300.2, NULL, '2026-01-09 10:23:32.441919+00'),
	('8aa66f6a-88c2-47c5-935b-fa7540f600ab', '1079464d-9dcc-4f55-9c54-a774811e00bd', 'ss', 309.21, NULL, '2026-01-09 10:23:32.441919+00'),
	('76c891ae-3b8f-4597-adf6-167f382ea08e', '1079464d-9dcc-4f55-9c54-a774811e00bd', 'dbr', 324.67, NULL, '2026-01-09 10:23:32.441919+00'),
	('c53cfb85-6bf6-4f22-b97d-703fc03121a0', '1079464d-9dcc-4f55-9c54-a774811e00bd', 'retailer', 363.63, NULL, '2026-01-09 10:23:32.441919+00'),
	('51278203-a3a8-409a-90be-319c1b3ba7ed', '6e50aab5-78b4-45bc-a908-fc5ec6296330', 'cf', 167.31, NULL, '2026-01-09 10:23:32.441919+00'),
	('74a6c390-a483-4df1-8c52-e83f1df9ac29', '6e50aab5-78b4-45bc-a908-fc5ec6296330', 'ss', 172.33, NULL, '2026-01-09 10:23:32.441919+00'),
	('1650874f-7ac4-4a48-81e0-792100653499', '6e50aab5-78b4-45bc-a908-fc5ec6296330', 'dbr', 180.95, NULL, '2026-01-09 10:23:32.441919+00'),
	('0c8f1b6b-9fd3-41e3-a7b7-8fc9aa062d38', '6e50aab5-78b4-45bc-a908-fc5ec6296330', 'retailer', 202.66, NULL, '2026-01-09 10:23:32.441919+00'),
	('5a806da5-5072-49d2-8775-30320f53b989', 'ad004d8a-bacf-4b39-8315-ad9622f3fefb', 'cf', 167.31, NULL, '2026-01-09 10:23:32.441919+00'),
	('98f509fb-2a31-4406-b439-114bf62a269c', 'ad004d8a-bacf-4b39-8315-ad9622f3fefb', 'ss', 172.33, NULL, '2026-01-09 10:23:32.441919+00'),
	('7ccdec18-2ed4-4e93-a4f0-7bddf8e43b2e', 'ad004d8a-bacf-4b39-8315-ad9622f3fefb', 'dbr', 180.95, NULL, '2026-01-09 10:23:32.441919+00'),
	('494ab9d1-2ecb-49bd-8a73-0fad4c60f28f', 'ad004d8a-bacf-4b39-8315-ad9622f3fefb', 'retailer', 202.66, NULL, '2026-01-09 10:23:32.441919+00'),
	('8e4ef071-b754-4800-8f2b-6b0596f46e04', '6a78ed26-b387-4ff8-8b16-38dcb0fb731e', 'cf', 167.31, NULL, '2026-01-09 10:23:32.441919+00'),
	('654d8fce-5e38-4f9e-8cdd-5fcee2e694ef', '6a78ed26-b387-4ff8-8b16-38dcb0fb731e', 'ss', 172.33, NULL, '2026-01-09 10:23:32.441919+00'),
	('df5b08fc-93d6-402a-a364-e5b0aef6e0d1', '6a78ed26-b387-4ff8-8b16-38dcb0fb731e', 'dbr', 180.95, NULL, '2026-01-09 10:23:32.441919+00'),
	('abd14c42-66ff-497d-8e1e-0a8e43ebcfb5', '6a78ed26-b387-4ff8-8b16-38dcb0fb731e', 'retailer', 202.66, NULL, '2026-01-09 10:23:32.441919+00'),
	('a47b2909-5cc6-4177-98fb-8752ddd0c150', 'ee6ed3de-4e14-4f20-bc3e-d46de4821cfe', 'cf', 167.31, NULL, '2026-01-09 10:23:32.441919+00'),
	('bec7b2a0-15de-46cf-92db-ea7b2689769e', 'ee6ed3de-4e14-4f20-bc3e-d46de4821cfe', 'ss', 172.33, NULL, '2026-01-09 10:23:32.441919+00'),
	('aa52028b-44df-4b39-a3db-fa4e94a01f02', 'ee6ed3de-4e14-4f20-bc3e-d46de4821cfe', 'dbr', 180.95, NULL, '2026-01-09 10:23:32.441919+00'),
	('cfe0cd53-4b4a-4764-8646-205bab536f05', 'ee6ed3de-4e14-4f20-bc3e-d46de4821cfe', 'retailer', 202.66, NULL, '2026-01-09 10:23:32.441919+00'),
	('3c209951-78e3-4c9b-b999-67df97dcf30a', 'a4c7d69e-04f9-4bc1-9de6-a67803b7b1e4', 'cf', 112.07, NULL, '2026-01-09 10:23:32.441919+00'),
	('b1a27091-9266-4be3-bfbb-2661d6e1929b', 'a4c7d69e-04f9-4bc1-9de6-a67803b7b1e4', 'ss', 115.43, NULL, '2026-01-09 10:23:32.441919+00'),
	('b880ef83-9b7a-40e8-8783-a115493e630c', 'a4c7d69e-04f9-4bc1-9de6-a67803b7b1e4', 'dbr', 121.2, NULL, '2026-01-09 10:23:32.441919+00'),
	('6235b92c-2d6e-4a68-98fb-6bc57bf8dcf7', 'a4c7d69e-04f9-4bc1-9de6-a67803b7b1e4', 'retailer', 135.74, NULL, '2026-01-09 10:23:32.441919+00'),
	('8e9ade9b-3143-43af-9aa6-53e0e64d8ed2', 'd0ba0b4d-b484-4525-a367-4aa8aaac850c', 'cf', 112.07, NULL, '2026-01-09 10:23:32.441919+00'),
	('313147d5-8385-49a4-9066-f84f6d62cadb', 'd0ba0b4d-b484-4525-a367-4aa8aaac850c', 'ss', 115.43, NULL, '2026-01-09 10:23:32.441919+00'),
	('cf4580ff-1a76-44f6-9f2e-8bfcbe11cf9e', 'd0ba0b4d-b484-4525-a367-4aa8aaac850c', 'dbr', 121.2, NULL, '2026-01-09 10:23:32.441919+00'),
	('259d2908-336c-406f-9d03-74f3d8415fe3', 'd0ba0b4d-b484-4525-a367-4aa8aaac850c', 'retailer', 135.74, NULL, '2026-01-09 10:23:32.441919+00'),
	('03dcca73-13b1-41bf-a820-99102185ca85', '2ef36dcd-10c8-4f3d-813b-da71ea4fd8d7', 'cf', 9699.84, NULL, '2026-01-14 10:19:45.510204+00'),
	('987f82d7-4166-45d2-b800-4cd64ae1d832', '2ef36dcd-10c8-4f3d-813b-da71ea4fd8d7', 'ss', 9990.84, NULL, '2026-01-14 10:19:45.510204+00'),
	('6a75e946-5747-4a9d-9c0b-0cf7742da657', '2ef36dcd-10c8-4f3d-813b-da71ea4fd8d7', 'dbr', 10490.38, NULL, '2026-01-14 10:19:45.510204+00'),
	('17bb5d16-f569-4eec-b9c9-5bc1d9cec6f9', '2ef36dcd-10c8-4f3d-813b-da71ea4fd8d7', 'retailer', 11749.23, NULL, '2026-01-14 10:19:45.510204+00'),
	('4d751f95-6aad-4cb6-9bd3-ec260f2672f6', 'c84c91d5-f9c8-4c10-87c3-e3a58ba80321', 'cf', 9699.84, NULL, '2026-01-14 10:19:45.510204+00'),
	('b92b854b-44d7-4f64-b510-cfdacddd0419', 'c84c91d5-f9c8-4c10-87c3-e3a58ba80321', 'ss', 9990.84, NULL, '2026-01-14 10:19:45.510204+00'),
	('1530289c-c661-44b3-b530-e0a2f9b7c960', 'c84c91d5-f9c8-4c10-87c3-e3a58ba80321', 'dbr', 10490.38, NULL, '2026-01-14 10:19:45.510204+00'),
	('e7d41361-9c78-45f8-b024-68546cf21232', 'c84c91d5-f9c8-4c10-87c3-e3a58ba80321', 'retailer', 11749.23, NULL, '2026-01-14 10:19:45.510204+00'),
	('bdb2dcd4-12ea-435c-9ee8-e800358622d3', '14bf3d5c-9d76-418b-b06c-be5f3a07b6b3', 'cf', 21024.00, NULL, '2026-01-14 10:19:45.510204+00'),
	('1cfb1226-c3f6-4c68-9652-5cf9d6c7a22a', '14bf3d5c-9d76-418b-b06c-be5f3a07b6b3', 'ss', 21654.72, NULL, '2026-01-14 10:19:45.510204+00'),
	('a7303658-2c09-4cd1-babf-8aebe8088b91', '14bf3d5c-9d76-418b-b06c-be5f3a07b6b3', 'dbr', 22737.46, NULL, '2026-01-14 10:19:45.510204+00'),
	('8785f5ba-2fc5-454c-a265-c53f3c25180b', '14bf3d5c-9d76-418b-b06c-be5f3a07b6b3', 'retailer', 25465.96, NULL, '2026-01-14 10:19:45.510204+00'),
	('6d1951aa-2214-4691-ac7e-6107468d2287', '8c712aa7-1f16-4b01-aa47-6092e19dcada', 'cf', 25873.92, NULL, '2026-01-14 10:19:45.510204+00'),
	('d8d20333-05d6-4c29-a62d-684ac20a7e63', '8c712aa7-1f16-4b01-aa47-6092e19dcada', 'ss', 26650.14, NULL, '2026-01-14 10:19:45.510204+00'),
	('9c48b814-47bf-4eb1-bd1a-ed8531f050a0', '8c712aa7-1f16-4b01-aa47-6092e19dcada', 'dbr', 27982.65, NULL, '2026-01-14 10:19:45.510204+00'),
	('f783b149-7d9a-4c04-a8c5-4e30ed8a484c', '8c712aa7-1f16-4b01-aa47-6092e19dcada', 'retailer', 31340.57, NULL, '2026-01-14 10:19:45.510204+00'),
	('5a63244d-6aa5-4f8f-a924-ce5dbd4bee77', '2732802e-4ef5-48a1-bea9-099646195271', 'cf', 9435.00, NULL, '2026-01-19 06:09:25.066838+00'),
	('9e658c89-c68c-4726-af4d-5b4ca4de6916', '2732802e-4ef5-48a1-bea9-099646195271', 'ss', 9718.05, NULL, '2026-01-19 06:09:25.066838+00'),
	('ec580c00-3517-41ee-a4a4-b0f5673809fa', '2732802e-4ef5-48a1-bea9-099646195271', 'dbr', 10203.95, NULL, '2026-01-19 06:09:25.066838+00'),
	('3d2db87f-bd1d-4d26-8cf7-4aa67f8ab522', '2732802e-4ef5-48a1-bea9-099646195271', 'retailer', 11428.42, NULL, '2026-01-19 06:09:25.066838+00'),
	('6c0a87f5-8f10-4c0c-8eb8-fc5d2d57217c', '29bbe35c-9a7b-4a84-be38-662a7430cc79', 'cf', 9435.00, NULL, '2026-01-19 06:09:25.066838+00'),
	('1d3a9416-d5c3-4054-8447-6fc199e48823', '29bbe35c-9a7b-4a84-be38-662a7430cc79', 'ss', 9718.05, NULL, '2026-01-19 06:09:25.066838+00'),
	('56f0d574-72c2-49fa-ac4c-e8d79b59b5f1', '29bbe35c-9a7b-4a84-be38-662a7430cc79', 'dbr', 10203.95, NULL, '2026-01-19 06:09:25.066838+00'),
	('bfb048e6-0405-4f7a-bc14-1b8410d8b0ab', '29bbe35c-9a7b-4a84-be38-662a7430cc79', 'retailer', 11428.42, NULL, '2026-01-19 06:09:25.066838+00'),
	('3a7420eb-d707-4952-bcca-5a99fb5edfdd', '64d42cfe-96cd-4bcf-8133-4215b62ecc9d', 'cf', 5896.80, NULL, '2026-01-19 06:09:25.066838+00'),
	('0fb012d8-ae0e-4ebc-acee-e27b8ad1ae4d', '64d42cfe-96cd-4bcf-8133-4215b62ecc9d', 'ss', 6073.70, NULL, '2026-01-19 06:09:25.066838+00'),
	('2a45506d-b1ce-43cb-8e84-17999c460ef1', '64d42cfe-96cd-4bcf-8133-4215b62ecc9d', 'dbr', 6377.39, NULL, '2026-01-19 06:09:25.066838+00'),
	('748123fb-a6e2-4703-a654-29ef88cc18e9', '64d42cfe-96cd-4bcf-8133-4215b62ecc9d', 'retailer', 7142.68, NULL, '2026-01-19 06:09:25.066838+00'),
	('193c2e39-a4cd-4c88-b355-0efea68d9079', '800fb776-eaf0-49d5-be09-299f7660a2fd', 'cf', 9521.28, NULL, '2026-01-19 08:16:26.86168+00'),
	('cc1888bf-87eb-49f2-a852-7a69c9bfb929', '800fb776-eaf0-49d5-be09-299f7660a2fd', 'ss', 9806.92, NULL, '2026-01-19 08:16:26.86168+00'),
	('21a80a68-d49a-40cf-b298-19b6a679a032', '800fb776-eaf0-49d5-be09-299f7660a2fd', 'dbr', 10493.40, NULL, '2026-01-19 08:16:26.86168+00'),
	('90cbbe85-6d76-47bc-b9a3-083eb8073657', '800fb776-eaf0-49d5-be09-299f7660a2fd', 'retailer', 11752.61, NULL, '2026-01-19 08:16:26.86168+00'),
	('17df3233-47d1-4790-bed0-27924a1ee849', '9fc9ce11-e10f-4a39-95ed-104dd518e762', 'cf', 25390.08, NULL, '2026-01-19 08:16:26.86168+00'),
	('30d3a50f-64f5-4928-82bd-9565a7260f96', '9fc9ce11-e10f-4a39-95ed-104dd518e762', 'ss', 26151.78, NULL, '2026-01-19 08:16:26.86168+00'),
	('3b64f950-dfc1-4c24-9254-70622e07c113', '9fc9ce11-e10f-4a39-95ed-104dd518e762', 'dbr', 27982.40, NULL, '2026-01-19 08:16:26.86168+00'),
	('8085374a-b42a-4e61-8031-6c13c68c3c84', '9fc9ce11-e10f-4a39-95ed-104dd518e762', 'retailer', 31340.29, NULL, '2026-01-19 08:16:26.86168+00'),
	('447cc877-7b82-43f1-8848-867a4e46812e', 'ec55df01-dab5-491d-86b0-ebc2102fba0d', 'cf', 9521.28, NULL, '2026-01-19 08:16:26.86168+00'),
	('ddde3c8e-e85f-4d74-95ef-21709cd6ca26', 'ec55df01-dab5-491d-86b0-ebc2102fba0d', 'ss', 9806.92, NULL, '2026-01-19 08:16:26.86168+00'),
	('8c82f5e5-e6c6-46c5-9ef1-21e12def8bed', 'ec55df01-dab5-491d-86b0-ebc2102fba0d', 'dbr', 10493.40, NULL, '2026-01-19 08:16:26.86168+00'),
	('c7331ef3-1bff-4877-ae43-7b105b38e517', 'ec55df01-dab5-491d-86b0-ebc2102fba0d', 'retailer', 11752.61, NULL, '2026-01-19 08:16:26.86168+00'),
	('f6425dda-0697-4e1c-8d25-36fdd20578b1', '0ecbf1cd-c80b-46c6-9b77-f13c046b5c4d', 'cf', 20632.32, NULL, '2026-01-19 08:16:26.86168+00'),
	('30b6b825-d0f0-4fd3-9932-fe8ddb0b4ee7', '0ecbf1cd-c80b-46c6-9b77-f13c046b5c4d', 'ss', 21251.29, NULL, '2026-01-19 08:16:26.86168+00'),
	('d510f188-27e5-4869-9056-369edd710349', '0ecbf1cd-c80b-46c6-9b77-f13c046b5c4d', 'dbr', 22738.88, NULL, '2026-01-19 08:16:26.86168+00'),
	('55973f3d-8e21-40cb-b4eb-38889fb4af89', '0ecbf1cd-c80b-46c6-9b77-f13c046b5c4d', 'retailer', 25467.55, NULL, '2026-01-19 08:16:26.86168+00'),
	('228cd3ee-56b1-437f-b9fd-94580d00462b', '69abe177-da5b-4598-97ec-d9a16675842c', 'cf', 5786.40, NULL, '2026-01-19 08:16:26.86168+00'),
	('385d64c5-377a-4051-82e0-3d112fc59700', '69abe177-da5b-4598-97ec-d9a16675842c', 'ss', 5959.99, NULL, '2026-01-19 08:16:26.86168+00'),
	('aa61026c-f965-4466-a5ca-c3171f3abf5c', '69abe177-da5b-4598-97ec-d9a16675842c', 'dbr', 6377.19, NULL, '2026-01-19 08:16:26.86168+00'),
	('fc34249d-1976-4caf-ab3a-c5e208519aee', '69abe177-da5b-4598-97ec-d9a16675842c', 'retailer', 7142.45, NULL, '2026-01-19 08:16:26.86168+00'),
	('7a45d317-f6c1-4635-ad45-5a67764aa80e', '222d1e5f-fb42-4e1c-8b61-442c26e4f64f', 'cf', 9258.60, NULL, '2026-01-19 08:16:26.86168+00'),
	('0fbbd284-7c02-4f86-8fb1-635bba69eae9', '222d1e5f-fb42-4e1c-8b61-442c26e4f64f', 'ss', 9536.36, NULL, '2026-01-19 08:16:26.86168+00'),
	('78fd1bd5-1728-4f80-8825-ecb58d54ca81', '222d1e5f-fb42-4e1c-8b61-442c26e4f64f', 'dbr', 10203.91, NULL, '2026-01-19 08:16:26.86168+00'),
	('8b4bfce7-6ebd-4c6e-b1e3-340e1cd6ae5d', '222d1e5f-fb42-4e1c-8b61-442c26e4f64f', 'retailer', 11428.38, NULL, '2026-01-19 08:16:26.86168+00'),
	('5010db88-772a-4e7d-9e74-e89979104b93', 'd42a0e16-a436-4331-9438-3c9f6c3db242', 'cf', 9258.60, NULL, '2026-01-19 08:16:26.86168+00'),
	('63050f63-fb5d-4cef-ba37-8fe574547ab8', 'd42a0e16-a436-4331-9438-3c9f6c3db242', 'ss', 9536.36, NULL, '2026-01-19 08:16:26.86168+00'),
	('7461e7b9-1557-4918-bca5-48ecb027ea74', 'd42a0e16-a436-4331-9438-3c9f6c3db242', 'dbr', 10203.91, NULL, '2026-01-19 08:16:26.86168+00'),
	('7902b471-f56b-496c-82c0-5f314b62e6ac', 'd42a0e16-a436-4331-9438-3c9f6c3db242', 'retailer', 11428.38, NULL, '2026-01-19 08:16:26.86168+00'),
	('3d376c66-5ed6-4ab8-916b-d0bd5df92e2c', '198a8ccd-9339-433a-8181-2037a8e5b195', 'cf', 9429.12, NULL, '2026-01-19 08:28:04.530996+00'),
	('c82ed4c7-43ca-4984-b992-7b01ee7457e3', '198a8ccd-9339-433a-8181-2037a8e5b195', 'ss', 9711.99, NULL, '2026-01-19 08:28:04.530996+00'),
	('a095c183-da2d-4756-b4a1-17912664ce76', '198a8ccd-9339-433a-8181-2037a8e5b195', 'dbr', 10488.95, NULL, '2026-01-19 08:28:04.530996+00'),
	('e07162f0-dba7-40b4-841f-b4cf2b5d5f27', '198a8ccd-9339-433a-8181-2037a8e5b195', 'retailer', 11747.62, NULL, '2026-01-19 08:28:04.530996+00'),
	('6e5b5704-8a17-478b-ac02-c6ba645cc9ec', '175c2f0c-82be-4723-a7ed-fd92b959af99', 'cf', 25159.68, NULL, '2026-01-19 08:28:04.530996+00'),
	('fdac3367-b3c6-4950-8d85-13346eacccba', '175c2f0c-82be-4723-a7ed-fd92b959af99', 'ss', 25914.47, NULL, '2026-01-19 08:28:04.530996+00'),
	('d0ced4e1-b799-4fd8-b746-99c249dafc55', '175c2f0c-82be-4723-a7ed-fd92b959af99', 'dbr', 27987.63, NULL, '2026-01-19 08:28:04.530996+00'),
	('c179f69d-ac6f-4023-bc20-e819d3bcd6ff', '175c2f0c-82be-4723-a7ed-fd92b959af99', 'retailer', 31346.15, NULL, '2026-01-19 08:28:04.530996+00'),
	('4078f28f-2731-49f6-906a-4acc921e2ffd', 'f7e26c1e-c6da-4ee7-9537-3275374148a6', 'cf', 9429.12, NULL, '2026-01-19 08:28:04.530996+00'),
	('f1c56c0e-be14-43cf-a03a-d3504f2e6892', 'f7e26c1e-c6da-4ee7-9537-3275374148a6', 'ss', 9711.99, NULL, '2026-01-19 08:28:04.530996+00'),
	('396b170a-704d-4d27-a5ac-1b0549b4d731', 'f7e26c1e-c6da-4ee7-9537-3275374148a6', 'dbr', 10488.95, NULL, '2026-01-19 08:28:04.530996+00'),
	('497804f6-2f97-46e7-ab24-65eae55a6473', 'f7e26c1e-c6da-4ee7-9537-3275374148a6', 'retailer', 11747.62, NULL, '2026-01-19 08:28:04.530996+00'),
	('25fc82bf-cb30-4077-8e0e-244a86d80b45', '8285493f-d713-44c9-86e3-1ac51d3f998e', 'cf', 20436.48, NULL, '2026-01-19 08:28:04.530996+00'),
	('8f1bc06e-f68e-453b-af8e-95e0811aac9f', '8285493f-d713-44c9-86e3-1ac51d3f998e', 'ss', 21049.57, NULL, '2026-01-19 08:28:04.530996+00'),
	('e68effa7-a066-4ba8-bea2-51a19cfcccca', '8285493f-d713-44c9-86e3-1ac51d3f998e', 'dbr', 22733.54, NULL, '2026-01-19 08:28:04.530996+00'),
	('6b01d159-75d2-4d82-a0a9-bcc0e4eff899', '8285493f-d713-44c9-86e3-1ac51d3f998e', 'retailer', 25461.56, NULL, '2026-01-19 08:28:04.530996+00'),
	('05929b89-4bb2-472b-bda4-afb8945b67fb', '183d0cdd-1fbe-4844-bd6c-f214e9cfc99f', 'cf', 5732.40, NULL, '2026-01-19 08:28:04.530996+00'),
	('0b7756dd-f39d-4ad1-8caf-aa52d6c5ad33', '183d0cdd-1fbe-4844-bd6c-f214e9cfc99f', 'ss', 5904.37, NULL, '2026-01-19 08:28:04.530996+00'),
	('140b2baa-2b79-4389-ba23-06c1efebabfb', '183d0cdd-1fbe-4844-bd6c-f214e9cfc99f', 'dbr', 6376.72, NULL, '2026-01-19 08:28:04.530996+00'),
	('45fa574b-8850-447f-9b63-9e795434a336', '183d0cdd-1fbe-4844-bd6c-f214e9cfc99f', 'retailer', 7141.93, NULL, '2026-01-19 08:28:04.530996+00'),
	('2aa78231-5081-4d2a-8da2-5ff9f340e379', 'b5e6488a-342f-4a01-a361-57f4a3825ffe', 'cf', 9172.80, NULL, '2026-01-19 08:28:04.530996+00'),
	('f1738f2a-3df0-45aa-892c-97bc50063cde', 'b5e6488a-342f-4a01-a361-57f4a3825ffe', 'ss', 9447.98, NULL, '2026-01-19 08:28:04.530996+00'),
	('500d5a72-d1fe-4959-9f5a-569784e73e39', 'b5e6488a-342f-4a01-a361-57f4a3825ffe', 'dbr', 10203.82, NULL, '2026-01-19 08:28:04.530996+00'),
	('951b8ede-2062-4f1d-b7d2-a0fb69240d96', 'b5e6488a-342f-4a01-a361-57f4a3825ffe', 'retailer', 11428.28, NULL, '2026-01-19 08:28:04.530996+00'),
	('305fc1ff-86b8-4f0c-b181-4cacf4506a42', '97557c13-db6c-47a3-8c1b-ff890b99624c', 'cf', 9172.80, NULL, '2026-01-19 08:28:04.530996+00'),
	('27917749-99b4-409f-9479-40458bfc2093', '97557c13-db6c-47a3-8c1b-ff890b99624c', 'ss', 9447.98, NULL, '2026-01-19 08:28:04.530996+00'),
	('4c75d2bf-acca-43a6-96ff-4ac148f1c699', '97557c13-db6c-47a3-8c1b-ff890b99624c', 'dbr', 10203.82, NULL, '2026-01-19 08:28:04.530996+00'),
	('e11da308-bea5-4092-a6d6-34d076ad5d6f', '97557c13-db6c-47a3-8c1b-ff890b99624c', 'retailer', 11428.28, NULL, '2026-01-19 08:28:04.530996+00'),
	('7b708f19-7801-4ad2-b11b-89a588ccec7a', '86598fc9-69bf-4056-9469-ffdc06293558', 'cf', 152.88, NULL, '2026-02-02 06:05:02.48329+00'),
	('83cb8a1e-9b6c-4812-b85f-aba05666f7f0', '86598fc9-69bf-4056-9469-ffdc06293558', 'ss', 157.47, NULL, '2026-02-02 06:05:02.48329+00'),
	('a356e7f4-92bd-4a23-9d7e-e044d30e5e6a', '86598fc9-69bf-4056-9469-ffdc06293558', 'dbr', 165.11, NULL, '2026-02-02 06:05:02.48329+00'),
	('61fde8c6-5211-4e08-9f8e-28d5fed3d82a', '86598fc9-69bf-4056-9469-ffdc06293558', 'retailer', 171.23, NULL, '2026-02-02 06:05:02.48329+00'),
	('2aee0989-fcef-4c7d-8229-5eefd7409a9b', 'a0e582d9-b0bc-4ca4-b80d-a43e659e4d29', 'cf', 152.88, NULL, '2026-02-02 06:05:02.48329+00'),
	('584fbf1e-4959-4013-96a3-7db40c65f409', 'a0e582d9-b0bc-4ca4-b80d-a43e659e4d29', 'ss', 157.47, NULL, '2026-02-02 06:05:02.48329+00'),
	('d5c08407-4a3f-4f26-9808-001ef704ec3e', 'a0e582d9-b0bc-4ca4-b80d-a43e659e4d29', 'dbr', 165.11, NULL, '2026-02-02 06:05:02.48329+00'),
	('098f70cd-4ede-4e39-8b97-64d98aa6bf7e', 'a0e582d9-b0bc-4ca4-b80d-a43e659e4d29', 'retailer', 171.23, NULL, '2026-02-02 06:05:02.48329+00'),
	('69a760d4-5263-4ed7-bdf4-f3bf475e2a9f', '829e3841-9ce2-4798-b591-2c36c0671a83', 'cf', 95.54, NULL, '2026-02-02 06:05:02.48329+00'),
	('5211f014-b61a-4251-8df0-1a8f98972d88', '829e3841-9ce2-4798-b591-2c36c0671a83', 'ss', 98.41, NULL, '2026-02-02 06:05:02.48329+00'),
	('9c0e45c7-1d61-425e-94d5-ff2f3aa36016', '829e3841-9ce2-4798-b591-2c36c0671a83', 'dbr', 103.18, NULL, '2026-02-02 06:05:02.48329+00'),
	('14f8bacd-f8ac-4fe6-9256-6deff01e28d7', '829e3841-9ce2-4798-b591-2c36c0671a83', 'retailer', 107.00, NULL, '2026-02-02 06:05:02.48329+00'),
	('ef6fa74d-8a29-44eb-9e14-3a7e61a3ce1a', 'efaf6e4b-3181-4b15-b942-7a8829a508e2', 'cf', 16.37, NULL, '2026-02-02 06:05:02.48329+00'),
	('16a9065b-8223-4649-a028-e95192e33cca', 'efaf6e4b-3181-4b15-b942-7a8829a508e2', 'ss', 16.86, NULL, '2026-02-02 06:05:02.48329+00'),
	('a5b76c1a-d706-4b73-91e5-ec40d83406ee', 'efaf6e4b-3181-4b15-b942-7a8829a508e2', 'dbr', 17.68, NULL, '2026-02-02 06:05:02.48329+00'),
	('3fdeaa8e-8885-4f1c-8036-2cbf664f70ea', 'efaf6e4b-3181-4b15-b942-7a8829a508e2', 'retailer', 18.33, NULL, '2026-02-02 06:05:02.48329+00'),
	('2f1c0ac4-b129-42b7-adce-e258960972cc', '4d63d060-2951-4eb0-b436-672a2177c3e9', 'cf', 16.37, NULL, '2026-02-02 06:05:02.48329+00'),
	('fe714673-44a8-4e13-a017-dd650636f8a5', '4d63d060-2951-4eb0-b436-672a2177c3e9', 'ss', 16.86, NULL, '2026-02-02 06:05:02.48329+00'),
	('64669717-6046-406a-ba4c-e1759095ea8f', '4d63d060-2951-4eb0-b436-672a2177c3e9', 'dbr', 17.68, NULL, '2026-02-02 06:05:02.48329+00'),
	('0c7ac9cd-6ce9-4361-b340-a16219e5a6e9', '4d63d060-2951-4eb0-b436-672a2177c3e9', 'retailer', 18.33, NULL, '2026-02-02 06:05:02.48329+00'),
	('d239d475-d66b-4ef3-9765-64a586f3470c', '1abec88a-9d48-4d2a-84d5-ca5ab0e69fe6', 'cf', 35.48, NULL, '2026-02-02 06:05:02.48329+00'),
	('ecd5902b-78bb-421d-831f-1316a887c33e', '1abec88a-9d48-4d2a-84d5-ca5ab0e69fe6', 'ss', 36.54, NULL, '2026-02-02 06:05:02.48329+00'),
	('31bd2817-605c-4815-baca-f483ccee3eb5', '1abec88a-9d48-4d2a-84d5-ca5ab0e69fe6', 'dbr', 38.32, NULL, '2026-02-02 06:05:02.48329+00'),
	('3f112f31-2b69-4fe4-9d1d-d7298da7fc0f', '1abec88a-9d48-4d2a-84d5-ca5ab0e69fe6', 'retailer', 39.74, NULL, '2026-02-02 06:05:02.48329+00'),
	('13acf6b5-e025-46e3-b122-0056f5c4ab6d', '06e8c9b4-c4b6-41e1-bdf2-afee35380bab', 'cf', 43.68, NULL, '2026-02-02 06:05:02.48329+00'),
	('457ced71-17ff-480b-aa99-a64c44ac1e02', '06e8c9b4-c4b6-41e1-bdf2-afee35380bab', 'ss', 44.99, NULL, '2026-02-02 06:05:02.48329+00'),
	('38734efd-714f-49ba-862f-b71ea3b0ba8b', '06e8c9b4-c4b6-41e1-bdf2-afee35380bab', 'dbr', 47.17, NULL, '2026-02-02 06:05:02.48329+00'),
	('edd1d4ea-9dcf-407a-990c-7cb079947a85', '06e8c9b4-c4b6-41e1-bdf2-afee35380bab', 'retailer', 48.92, NULL, '2026-02-02 06:05:02.48329+00'),
	('e6b3e703-0033-4a3c-ac4a-a02b572f28d8', '3511ba60-f456-4598-a28c-83c679ea110b', 'cf', 160.52, NULL, '2026-02-03 09:11:09.703138+00'),
	('3fbe6d01-af72-4d67-91c0-ac421a32e1b8', '3511ba60-f456-4598-a28c-83c679ea110b', 'ss', 165.34, NULL, '2026-02-03 09:11:09.703138+00'),
	('feefd14f-a8ef-4b62-b991-8f24a8d3c735', '3511ba60-f456-4598-a28c-83c679ea110b', 'dbr', 178.56, NULL, '2026-02-03 09:11:09.703138+00'),
	('0602ca9e-90de-4dd0-ad51-9423b3b35f11', '3511ba60-f456-4598-a28c-83c679ea110b', 'retailer', 199.99, NULL, '2026-02-03 09:11:09.703138+00'),
	('3045ae4e-ed02-4e5a-a2c8-8836da907298', '42752e78-32b6-49af-8392-de8d2819dc58', 'cf', 89.89, NULL, '2026-02-03 09:51:29.387316+00'),
	('b0eea7cb-95fc-4f35-a1a1-e17de100d6d9', '42752e78-32b6-49af-8392-de8d2819dc58', 'ss', 92.59, NULL, '2026-02-03 09:51:29.387316+00'),
	('ae5e72e7-8c88-4484-ad71-b93da18e539f', '42752e78-32b6-49af-8392-de8d2819dc58', 'dbr', 99.99, NULL, '2026-02-03 09:51:29.387316+00'),
	('639b05b9-373f-4e9f-b221-593066c7d123', '42752e78-32b6-49af-8392-de8d2819dc58', 'retailer', 111.99, NULL, '2026-02-03 09:51:29.387316+00');


--
-- Data for Name: product_uom_conversions; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO "public"."product_uom_conversions" ("id", "product_id", "from_uom_id", "to_uom_id", "multiplier", "created_at", "conversion_factor") VALUES
	('7093af5c-3765-48e6-a709-c6fd9119ae32', 'c31aa63f-1318-41ea-b3b7-b6322328fceb', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', '0cdfcea9-1c35-446f-9487-621317d6f0c7', 10, '2026-02-06 10:17:49.625612+00', 10.0000),
	('7138805e-2c0f-4136-bcfe-b1f33c53f367', 'c31aa63f-1318-41ea-b3b7-b6322328fceb', '0cdfcea9-1c35-446f-9487-621317d6f0c7', '844630ab-7125-4b0f-b5f1-1d7c1826fe67', 10, '2026-02-06 10:17:49.625612+00', 10.0000),
	('2d832dab-242f-4eed-acf9-f46200d349c1', 'c31aa63f-1318-41ea-b3b7-b6322328fceb', '844630ab-7125-4b0f-b5f1-1d7c1826fe67', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', 10, '2026-02-06 10:17:49.625612+00', 10.0000),
	('bd1aedc0-8265-474b-a378-becd20b5f134', 'ebe67a37-4163-4230-8693-30522adc8f7d', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', '0cdfcea9-1c35-446f-9487-621317d6f0c7', 40, '2026-02-06 10:17:49.625612+00', 40.0000),
	('6be7fabe-9ee2-4497-bfb2-f7fb15f12d70', 'ebe67a37-4163-4230-8693-30522adc8f7d', '0cdfcea9-1c35-446f-9487-621317d6f0c7', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', 12, '2026-02-06 10:17:49.625612+00', 12.0000),
	('3c8eae97-e1d1-4127-a141-e23e6365efe3', 'f07768b9-194d-485c-92ee-d41e4437488f', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', '41fd7812-9729-4a40-803b-61d53593d5c6', 16, '2026-02-06 10:17:49.625612+00', 16.0000),
	('e4695193-f187-4b66-9c5f-01ed77a1e01f', 'f07768b9-194d-485c-92ee-d41e4437488f', '41fd7812-9729-4a40-803b-61d53593d5c6', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', 220, '2026-02-06 10:17:49.625612+00', 220.0000),
	('468aa556-b1a6-4156-9b65-2a2c3ce35b88', '9d988a1b-165e-4752-9ee4-9b8165ec9c6d', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', '41fd7812-9729-4a40-803b-61d53593d5c6', 16, '2026-02-06 10:17:49.625612+00', 16.0000),
	('2222c2a3-a8cc-41d3-8e8b-8d26c517bbeb', '9d988a1b-165e-4752-9ee4-9b8165ec9c6d', '41fd7812-9729-4a40-803b-61d53593d5c6', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', 220, '2026-02-06 10:17:49.625612+00', 220.0000),
	('5a98a6c6-43e5-48e8-997f-8f4d85a0bc55', 'a58edab7-b51c-41ee-8b89-ab15b9d92d7b', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', '41fd7812-9729-4a40-803b-61d53593d5c6', 16, '2026-02-06 10:17:49.625612+00', 16.0000),
	('1fc839e6-886b-4aa1-8a56-b9ffc5bd56a8', 'a58edab7-b51c-41ee-8b89-ab15b9d92d7b', '41fd7812-9729-4a40-803b-61d53593d5c6', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', 220, '2026-02-06 10:17:49.625612+00', 220.0000),
	('622b5b39-81bf-4a6d-9cd4-da5925d92a68', '4b8b9dcc-066d-4e3e-8f7d-3d01d008c500', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', '41fd7812-9729-4a40-803b-61d53593d5c6', 16, '2026-02-06 10:17:49.625612+00', 16.0000),
	('2073cfd8-1196-4650-b9f8-677098d35e95', '4b8b9dcc-066d-4e3e-8f7d-3d01d008c500', '41fd7812-9729-4a40-803b-61d53593d5c6', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', 220, '2026-02-06 10:17:49.625612+00', 220.0000),
	('092bf0cf-29c4-49c6-bf19-f69d180a8239', 'f8ff0e9b-a5f2-4b87-8a58-0ed87838018b', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', '41fd7812-9729-4a40-803b-61d53593d5c6', 16, '2026-02-06 10:17:49.625612+00', 16.0000),
	('b52e0b7f-db45-45e6-bbc1-a5e832e5a343', 'f8ff0e9b-a5f2-4b87-8a58-0ed87838018b', '41fd7812-9729-4a40-803b-61d53593d5c6', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', 220, '2026-02-06 10:17:49.625612+00', 220.0000),
	('5658080b-2d47-4b5e-9363-35e1dd4eab24', '54d5a20b-fe0b-4560-93cd-47b72affb71e', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', '41fd7812-9729-4a40-803b-61d53593d5c6', 16, '2026-02-06 10:17:49.625612+00', 16.0000),
	('35f5490f-9003-4aaa-a4b7-427fa1758227', '54d5a20b-fe0b-4560-93cd-47b72affb71e', '41fd7812-9729-4a40-803b-61d53593d5c6', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', 220, '2026-02-06 10:17:49.625612+00', 220.0000),
	('f90b9056-fe69-4477-b1a9-2b7cb56d98de', '17daa5c0-9f5a-4a67-9e71-3c21f0e8f18a', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', '41fd7812-9729-4a40-803b-61d53593d5c6', 16, '2026-02-06 10:17:49.625612+00', 16.0000),
	('948e0407-b92b-4905-a852-177fa16a3799', '17daa5c0-9f5a-4a67-9e71-3c21f0e8f18a', '41fd7812-9729-4a40-803b-61d53593d5c6', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', 220, '2026-02-06 10:17:49.625612+00', 220.0000),
	('354e12a1-d2ef-499e-aef8-bced7ecb344f', '8b6e4f30-55dd-45e1-bb23-d219be42cb3b', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', '41fd7812-9729-4a40-803b-61d53593d5c6', 16, '2026-02-06 10:17:49.625612+00', 16.0000),
	('435ab177-b27d-4886-8e35-8348805839a6', '8b6e4f30-55dd-45e1-bb23-d219be42cb3b', '41fd7812-9729-4a40-803b-61d53593d5c6', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', 220, '2026-02-06 10:17:49.625612+00', 220.0000),
	('0a6c9166-c375-4738-81db-b3dc75939fbf', '12944b53-a0ec-4b23-8f85-26987652bec7', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', '41fd7812-9729-4a40-803b-61d53593d5c6', 16, '2026-02-06 10:17:49.625612+00', 16.0000),
	('95f4a08f-bec7-4983-a977-220d46fcea69', '12944b53-a0ec-4b23-8f85-26987652bec7', '41fd7812-9729-4a40-803b-61d53593d5c6', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', 220, '2026-02-06 10:17:49.625612+00', 220.0000),
	('c1d1ce85-b38d-4dbd-9564-77dc5d38aec6', '1132a748-8e6a-4cbe-bd2e-b631b08c5299', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', '41fd7812-9729-4a40-803b-61d53593d5c6', 16, '2026-02-06 10:17:49.625612+00', 16.0000),
	('ee7f5b6d-aac2-4926-9b5a-d45e60da92f1', '1132a748-8e6a-4cbe-bd2e-b631b08c5299', '41fd7812-9729-4a40-803b-61d53593d5c6', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', 220, '2026-02-06 10:17:49.625612+00', 220.0000),
	('47370797-0f5e-4c06-b2aa-683cc61ab738', '6dfd3869-3f42-420d-a8b5-14db9d79ebbc', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', '41fd7812-9729-4a40-803b-61d53593d5c6', 16, '2026-02-06 10:17:49.625612+00', 16.0000),
	('c010f188-0240-4c32-96de-eeb66bf4ce3c', '6dfd3869-3f42-420d-a8b5-14db9d79ebbc', '41fd7812-9729-4a40-803b-61d53593d5c6', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', 220, '2026-02-06 10:17:49.625612+00', 220.0000),
	('b591e954-7b60-4bc4-9fb0-cd819dd8db4c', '4ebef7d7-1ada-4fc0-b91f-57c998e6b986', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', '41fd7812-9729-4a40-803b-61d53593d5c6', 16, '2026-02-06 10:17:49.625612+00', 16.0000),
	('4247e1c0-dbc9-4bd9-8e4e-a64d69828457', '4ebef7d7-1ada-4fc0-b91f-57c998e6b986', '41fd7812-9729-4a40-803b-61d53593d5c6', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', 220, '2026-02-06 10:17:49.625612+00', 220.0000),
	('cc70827f-dc7d-4163-8418-894823cd80d4', '1e5409d1-7b90-402f-a378-5defb5e69f0f', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', '41fd7812-9729-4a40-803b-61d53593d5c6', 16, '2026-02-06 10:17:49.625612+00', 16.0000),
	('e50ec6f8-80f6-48fd-9336-6e20fe0f9ae8', '1e5409d1-7b90-402f-a378-5defb5e69f0f', '41fd7812-9729-4a40-803b-61d53593d5c6', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', 220, '2026-02-06 10:17:49.625612+00', 220.0000),
	('444392f1-7edd-4b8f-8d48-e3d96da05e7a', 'a22ded09-947e-42d9-a2aa-dd1b5dba399b', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', '41fd7812-9729-4a40-803b-61d53593d5c6', 16, '2026-02-06 10:17:49.625612+00', 16.0000),
	('00d0f1bd-7fb8-445d-bd5a-34392f42c925', 'a22ded09-947e-42d9-a2aa-dd1b5dba399b', '41fd7812-9729-4a40-803b-61d53593d5c6', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', 220, '2026-02-06 10:17:49.625612+00', 220.0000),
	('8da45e9a-ceff-47db-9467-267b018f4fde', 'a64da10d-c7f2-4c56-8d5c-c7ac93874af3', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', '41fd7812-9729-4a40-803b-61d53593d5c6', 16, '2026-02-06 10:17:49.625612+00', 16.0000),
	('265384fd-c8d7-4951-bb08-864c9e71c052', 'a64da10d-c7f2-4c56-8d5c-c7ac93874af3', '41fd7812-9729-4a40-803b-61d53593d5c6', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', 220, '2026-02-06 10:17:49.625612+00', 220.0000),
	('70e4f4e0-f543-4f5c-9c1c-e9c973e4950b', '87cbfcfa-e4ad-4835-bc6d-26e4b3ac0d50', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', '41fd7812-9729-4a40-803b-61d53593d5c6', 16, '2026-02-06 10:17:49.625612+00', 16.0000),
	('7a5ffdf6-5363-47d3-ab5d-e1bb2876145f', '87cbfcfa-e4ad-4835-bc6d-26e4b3ac0d50', '41fd7812-9729-4a40-803b-61d53593d5c6', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', 220, '2026-02-06 10:17:49.625612+00', 220.0000),
	('667742aa-f795-4db0-af50-4a4ea47a4c97', '6704d963-ee43-4223-be0d-319dfdd3e7f1', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', '41fd7812-9729-4a40-803b-61d53593d5c6', 16, '2026-02-06 10:17:49.625612+00', 16.0000),
	('f7b10099-d3d2-46d8-a8a8-8368fa312cb7', '6704d963-ee43-4223-be0d-319dfdd3e7f1', '41fd7812-9729-4a40-803b-61d53593d5c6', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', 220, '2026-02-06 10:17:49.625612+00', 220.0000),
	('ea8c9516-880e-4d9f-9271-9b952ffe311b', '136cbae5-835c-4207-8dbb-f1d90eca3ce2', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', '41fd7812-9729-4a40-803b-61d53593d5c6', 16, '2026-02-06 10:17:49.625612+00', 16.0000),
	('35f38574-8331-4a53-a24f-8afe6807b3a0', '136cbae5-835c-4207-8dbb-f1d90eca3ce2', '41fd7812-9729-4a40-803b-61d53593d5c6', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', 220, '2026-02-06 10:17:49.625612+00', 220.0000),
	('8d120e29-0224-4e01-8612-d41ca2f1273f', '7097e26c-64ba-44fb-a702-237d1d6bca0e', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', '41fd7812-9729-4a40-803b-61d53593d5c6', 16, '2026-02-06 10:17:49.625612+00', 16.0000),
	('72caf8bf-de70-46e1-b9d4-1307ab821c4b', '7097e26c-64ba-44fb-a702-237d1d6bca0e', '41fd7812-9729-4a40-803b-61d53593d5c6', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', 220, '2026-02-06 10:17:49.625612+00', 220.0000),
	('ba3bd06e-62f9-4cb0-a22e-7063755340b0', '0bc8e766-f61a-44c2-85b3-18c335ba1c3d', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', '41fd7812-9729-4a40-803b-61d53593d5c6', 16, '2026-02-06 10:17:49.625612+00', 16.0000),
	('5a448d40-c2db-4fdf-9ce0-b5140743f82a', '0bc8e766-f61a-44c2-85b3-18c335ba1c3d', '41fd7812-9729-4a40-803b-61d53593d5c6', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', 220, '2026-02-06 10:17:49.625612+00', 220.0000),
	('7603a6c0-8313-4606-b51b-ace46ce985c7', 'a5547993-93ed-4e3e-93bd-d741ed98d8f3', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', '41fd7812-9729-4a40-803b-61d53593d5c6', 16, '2026-02-06 10:17:49.625612+00', 16.0000),
	('2bf37c5c-e854-4a28-a6d9-06be8485d601', 'a5547993-93ed-4e3e-93bd-d741ed98d8f3', '41fd7812-9729-4a40-803b-61d53593d5c6', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', 220, '2026-02-06 10:17:49.625612+00', 220.0000),
	('52349f09-6714-418b-8be2-3702bbb5d203', 'e4bce538-dd19-4a8c-aff0-922f891c7fea', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', '41fd7812-9729-4a40-803b-61d53593d5c6', 16, '2026-02-06 10:17:49.625612+00', 16.0000),
	('7600fdf2-2cf4-4b6f-b840-0281c734bef4', 'e4bce538-dd19-4a8c-aff0-922f891c7fea', '41fd7812-9729-4a40-803b-61d53593d5c6', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', 220, '2026-02-06 10:17:49.625612+00', 220.0000),
	('11a860b0-8215-4da9-9082-32b5e327b5d5', 'ee9051eb-6fa5-41b4-bf8e-21adbba14a23', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', '41fd7812-9729-4a40-803b-61d53593d5c6', 16, '2026-02-06 10:17:49.625612+00', 16.0000),
	('33c1e599-f16e-4071-85dc-478c9a426eb1', 'ee9051eb-6fa5-41b4-bf8e-21adbba14a23', '41fd7812-9729-4a40-803b-61d53593d5c6', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', 220, '2026-02-06 10:17:49.625612+00', 220.0000),
	('9263d12b-2c79-450f-af0e-b744e4271335', '7b1ef263-5d23-49cd-bee2-b1bcbd749520', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', '41fd7812-9729-4a40-803b-61d53593d5c6', 16, '2026-02-06 10:17:49.625612+00', 16.0000),
	('77237acb-d4d0-4529-a117-6e5ecc89bef7', '7b1ef263-5d23-49cd-bee2-b1bcbd749520', '41fd7812-9729-4a40-803b-61d53593d5c6', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', 220, '2026-02-06 10:17:49.625612+00', 220.0000),
	('80f97648-fdab-4879-9126-3505f33bc388', '174bf9e7-b99f-4c69-b3d0-b57dbe9817de', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', '41fd7812-9729-4a40-803b-61d53593d5c6', 16, '2026-02-06 10:17:49.625612+00', 16.0000),
	('c82cf039-2e13-46b1-9b75-c89734691304', '174bf9e7-b99f-4c69-b3d0-b57dbe9817de', '41fd7812-9729-4a40-803b-61d53593d5c6', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', 220, '2026-02-06 10:17:49.625612+00', 220.0000),
	('cd045ece-2b92-450a-8801-2ff0ae2105d5', 'd4552a21-983a-48b4-acb4-6322e652b721', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', '41fd7812-9729-4a40-803b-61d53593d5c6', 16, '2026-02-06 10:17:49.625612+00', 16.0000),
	('b6a6c778-df93-46b4-8ade-bd97e7ea1a1e', 'd4552a21-983a-48b4-acb4-6322e652b721', '41fd7812-9729-4a40-803b-61d53593d5c6', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', 220, '2026-02-06 10:17:49.625612+00', 220.0000),
	('84d615c1-495f-4450-ad58-3255f2c96c8d', '4603d122-804b-4eae-916b-2846ea09ecb1', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', '41fd7812-9729-4a40-803b-61d53593d5c6', 16, '2026-02-06 10:17:49.625612+00', 16.0000),
	('dc9cd70c-bbb0-418d-8f50-aab055eac5d2', '4603d122-804b-4eae-916b-2846ea09ecb1', '41fd7812-9729-4a40-803b-61d53593d5c6', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', 220, '2026-02-06 10:17:49.625612+00', 220.0000),
	('4956bebb-8526-481a-a777-d33adccdd656', '3f47e9f2-4c92-4ae9-a365-e4b2cba6b291', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', '41fd7812-9729-4a40-803b-61d53593d5c6', 16, '2026-02-06 10:17:49.625612+00', 16.0000),
	('cd26330d-86c6-43aa-9d0d-ea6d4ce56e4b', '3f47e9f2-4c92-4ae9-a365-e4b2cba6b291', '41fd7812-9729-4a40-803b-61d53593d5c6', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', 220, '2026-02-06 10:17:49.625612+00', 220.0000),
	('23fd99cd-c77a-4c2f-b242-eab39527f4a4', 'a6327399-dd9c-485a-b9b7-651644bb1d60', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', '41fd7812-9729-4a40-803b-61d53593d5c6', 16, '2026-02-06 10:17:49.625612+00', 16.0000),
	('b76a0618-01d3-4a06-8a5c-6fe73ebabe3f', 'a6327399-dd9c-485a-b9b7-651644bb1d60', '41fd7812-9729-4a40-803b-61d53593d5c6', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', 220, '2026-02-06 10:17:49.625612+00', 220.0000),
	('e2dc9b50-fdf2-477e-83d0-47f95203fc6d', 'f5d3980b-3326-48b8-8fb4-27f5addf6748', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', '41fd7812-9729-4a40-803b-61d53593d5c6', 16, '2026-02-06 10:17:49.625612+00', 16.0000),
	('d538a362-26ea-4e33-8d39-3118beecf347', 'f5d3980b-3326-48b8-8fb4-27f5addf6748', '41fd7812-9729-4a40-803b-61d53593d5c6', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', 220, '2026-02-06 10:17:49.625612+00', 220.0000),
	('bdf2d2c5-b04b-431f-8bdd-f34294a35951', '9b368e22-17b9-4901-a5bb-e8d24c1cd417', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', '41fd7812-9729-4a40-803b-61d53593d5c6', 16, '2026-02-06 10:17:49.625612+00', 16.0000),
	('e3bdb2ba-ae25-4892-89cf-6dbf45c0abda', '9b368e22-17b9-4901-a5bb-e8d24c1cd417', '41fd7812-9729-4a40-803b-61d53593d5c6', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', 220, '2026-02-06 10:17:49.625612+00', 220.0000),
	('2a64725d-7531-4007-82d6-ed9930b56eaa', '0cfa526f-326f-40f3-83d8-b455748fb653', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', '41fd7812-9729-4a40-803b-61d53593d5c6', 16, '2026-02-06 10:17:49.625612+00', 16.0000),
	('0629e4e6-528e-43d5-9d9d-adc7c83ea3e9', '0cfa526f-326f-40f3-83d8-b455748fb653', '41fd7812-9729-4a40-803b-61d53593d5c6', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', 220, '2026-02-06 10:17:49.625612+00', 220.0000),
	('f3832484-8231-484e-b785-20fb32be06ee', 'b4ee1464-a318-4b60-bb8b-006ed705f0c1', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', '41fd7812-9729-4a40-803b-61d53593d5c6', 16, '2026-02-06 10:17:49.625612+00', 16.0000),
	('2cb74eca-b233-434c-b9e8-e3de678170af', 'b4ee1464-a318-4b60-bb8b-006ed705f0c1', '41fd7812-9729-4a40-803b-61d53593d5c6', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', 220, '2026-02-06 10:17:49.625612+00', 220.0000),
	('74a50a56-2125-4990-bf61-4308972fdac1', '12489aca-1a63-4703-8131-2ef8c8a8f19a', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', '0cdfcea9-1c35-446f-9487-621317d6f0c7', 6, '2026-02-06 10:41:48.468175+00', 6.0000),
	('fcd459a6-96ac-468f-8b5b-5fc1e35de457', '12489aca-1a63-4703-8131-2ef8c8a8f19a', '0cdfcea9-1c35-446f-9487-621317d6f0c7', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', 12, '2026-02-06 10:41:48.468175+00', 12.0000),
	('693d8257-d95c-41b2-b64f-d30877973461', 'a05fc306-e699-42c8-835e-244fa203e018', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', '0cdfcea9-1c35-446f-9487-621317d6f0c7', 6, '2026-02-06 10:41:48.468175+00', 6.0000),
	('9655b199-7416-4adc-b712-ad81ff1cc0a4', 'a05fc306-e699-42c8-835e-244fa203e018', '0cdfcea9-1c35-446f-9487-621317d6f0c7', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', 12, '2026-02-06 10:41:48.468175+00', 12.0000),
	('e4845b70-abed-4c34-8c53-a8fd1dd44d2c', 'f14c8f39-9715-4327-82f9-81144f381873', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', '0cdfcea9-1c35-446f-9487-621317d6f0c7', 6, '2026-02-06 10:41:48.468175+00', 6.0000),
	('008aca48-ca4c-4670-93d9-f303b99d1b46', 'f14c8f39-9715-4327-82f9-81144f381873', '0cdfcea9-1c35-446f-9487-621317d6f0c7', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', 12, '2026-02-06 10:41:48.468175+00', 12.0000),
	('2e139bf9-b4eb-46c1-bb4b-5b411ee66bf0', 'eda28db7-3427-4b7f-a6ea-6504213671bd', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', '0cdfcea9-1c35-446f-9487-621317d6f0c7', 6, '2026-02-06 10:41:48.468175+00', 6.0000),
	('b70a69ec-8462-45a0-abb1-bed417e7bb51', 'eda28db7-3427-4b7f-a6ea-6504213671bd', '0cdfcea9-1c35-446f-9487-621317d6f0c7', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', 12, '2026-02-06 10:41:48.468175+00', 12.0000),
	('0add52e9-0637-4ca1-8d2e-87f5ac7122e5', '02c5d509-4f84-4d50-921c-11e6422c76b1', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', '0cdfcea9-1c35-446f-9487-621317d6f0c7', 6, '2026-02-06 10:41:48.468175+00', 6.0000),
	('2e90c2ff-3e61-4d24-810f-417a93098f37', '02c5d509-4f84-4d50-921c-11e6422c76b1', '0cdfcea9-1c35-446f-9487-621317d6f0c7', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', 12, '2026-02-06 10:41:48.468175+00', 12.0000),
	('4191ae24-028f-45f7-ae9f-6192eb5594f1', 'cb302bdf-64c7-4716-8398-b7bcba532535', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', '0cdfcea9-1c35-446f-9487-621317d6f0c7', 6, '2026-02-06 10:41:48.468175+00', 6.0000),
	('7d0f815e-6901-477e-8142-a1a2f85e75db', 'cb302bdf-64c7-4716-8398-b7bcba532535', '0cdfcea9-1c35-446f-9487-621317d6f0c7', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', 12, '2026-02-06 10:41:48.468175+00', 12.0000),
	('8a9d4bb5-07c7-4162-9db8-52d061b6b7f7', '3b5e83e3-ada0-4019-a041-af6cb12b9dcd', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', '0cdfcea9-1c35-446f-9487-621317d6f0c7', 6, '2026-02-06 10:41:48.468175+00', 6.0000),
	('3c277970-67b7-47fe-a77e-bac3f17cb2fb', '3b5e83e3-ada0-4019-a041-af6cb12b9dcd', '0cdfcea9-1c35-446f-9487-621317d6f0c7', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', 12, '2026-02-06 10:41:48.468175+00', 12.0000),
	('e2ece947-cf5a-441a-adc6-b494d704867f', 'cae19350-6971-44bc-b718-8a890155160c', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', '0cdfcea9-1c35-446f-9487-621317d6f0c7', 6, '2026-02-06 10:41:48.468175+00', 6.0000),
	('cd795a0b-e80a-44d7-b82e-e2a459e7db1c', 'cae19350-6971-44bc-b718-8a890155160c', '0cdfcea9-1c35-446f-9487-621317d6f0c7', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', 12, '2026-02-06 10:41:48.468175+00', 12.0000),
	('c1afcb78-cda1-4920-8f9c-9a06255cf3fa', '2a924222-16ab-477c-b504-53b1df64af86', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', '0cdfcea9-1c35-446f-9487-621317d6f0c7', 6, '2026-02-06 10:41:48.468175+00', 6.0000),
	('a78744cd-b3ee-4918-ae5e-fe775178db2d', '2a924222-16ab-477c-b504-53b1df64af86', '0cdfcea9-1c35-446f-9487-621317d6f0c7', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', 12, '2026-02-06 10:41:48.468175+00', 12.0000),
	('9277597b-cf83-4a92-a659-9405e188c4e1', '25c82ebd-9edd-471b-8769-308663143aae', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', '0cdfcea9-1c35-446f-9487-621317d6f0c7', 6, '2026-02-06 10:41:48.468175+00', 6.0000),
	('1e1bf4e9-569a-4ace-99b0-f534bb32e92b', '25c82ebd-9edd-471b-8769-308663143aae', '0cdfcea9-1c35-446f-9487-621317d6f0c7', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', 12, '2026-02-06 10:41:48.468175+00', 12.0000),
	('46716648-7272-427c-bb74-55fa3d6ad52b', '1a033fcf-d0a8-48c4-997d-f163de07ce8c', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', '0cdfcea9-1c35-446f-9487-621317d6f0c7', 6, '2026-02-06 10:41:48.468175+00', 6.0000),
	('6cc29f7a-0b30-41d2-92c8-eda8d77eeabe', '1a033fcf-d0a8-48c4-997d-f163de07ce8c', '0cdfcea9-1c35-446f-9487-621317d6f0c7', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', 12, '2026-02-06 10:41:48.468175+00', 12.0000),
	('4d3d5b00-b2fe-4e54-99d0-8f9958112cff', 'fb91a849-c7b1-4d47-9c51-b51e7b6f982f', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', '0cdfcea9-1c35-446f-9487-621317d6f0c7', 6, '2026-02-06 10:41:48.468175+00', 6.0000),
	('d6da38a7-d930-4fba-b001-503ae6b451be', 'fb91a849-c7b1-4d47-9c51-b51e7b6f982f', '0cdfcea9-1c35-446f-9487-621317d6f0c7', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', 12, '2026-02-06 10:41:48.468175+00', 12.0000),
	('b708344c-3b92-4c51-80c5-be7013b54d5f', 'd15e29d5-5f71-4303-9ca7-f897bce25004', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', '0cdfcea9-1c35-446f-9487-621317d6f0c7', 6, '2026-02-06 10:41:48.468175+00', 6.0000),
	('b43588f9-54e0-4057-8e39-3f81b49a3d97', 'd15e29d5-5f71-4303-9ca7-f897bce25004', '0cdfcea9-1c35-446f-9487-621317d6f0c7', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', 12, '2026-02-06 10:41:48.468175+00', 12.0000),
	('b32b5d0e-6f1f-4264-87d1-6e42a5b3aa83', '8af0c1c9-14e6-4151-a6b5-33a7596d447c', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', '0cdfcea9-1c35-446f-9487-621317d6f0c7', 6, '2026-02-06 10:41:48.468175+00', 6.0000),
	('9809353f-2ca8-4d44-afbd-944a506b0a77', '8af0c1c9-14e6-4151-a6b5-33a7596d447c', '0cdfcea9-1c35-446f-9487-621317d6f0c7', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', 12, '2026-02-06 10:41:48.468175+00', 12.0000),
	('8b394f44-0513-4437-a7ed-273a0c9e15b6', '98720167-bb8b-4907-b855-2f8cfb1187bc', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', '0cdfcea9-1c35-446f-9487-621317d6f0c7', 6, '2026-02-06 10:41:48.468175+00', 6.0000),
	('75e9547c-bd16-4632-b849-2f35e4871f96', '98720167-bb8b-4907-b855-2f8cfb1187bc', '0cdfcea9-1c35-446f-9487-621317d6f0c7', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', 12, '2026-02-06 10:41:48.468175+00', 12.0000);


--
-- Data for Name: stg_banat_prices; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- Data for Name: stg_banat_prices_v2; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO "public"."stg_banat_prices_v2" ("sku", "model", "price_uom_code", "base_price", "cf_price", "ss_price", "dbr_price", "retail_price") VALUES
	('BANAT_515986', 'BANAT 515986 (SWEEPY JR)', 'CASE', 68.61, 68.61, 70.67, 74.2, 81.62),
	('BANAT_512152', 'BANAT 512152 (BANAT RELAXION)', 'CASE', 85.76, 85.76, 88.33, 92.75, 102.02),
	('BANAT_516198', 'BANAT 516198 (BAMBOO SALT)', 'CASE', 85.76, 85.76, 88.33, 92.75, 102.02),
	('BANAT_514332', 'BANAT 514332 (CHARCOAL)', 'CASE', 85.76, 85.76, 88.33, 92.75, 102.02),
	('BANAT_515696', 'BANAT 515696 (MISWAK)', 'CASE', 85.76, 85.76, 88.33, 92.75, 102.02),
	('BANAT_516266', 'BANAT 516266 (SENSIPLUS PURE SOFT)', 'CASE', 85.76, 85.76, 88.33, 92.75, 102.02),
	('BANAT_513190', 'BANAT 513190 (UFO KIDS)', 'CASE', 85.76, 85.76, 88.33, 92.75, 102.02),
	('BANAT_511117', 'BANAT 511117 (DINO KIDS)', 'CASE', 85.76, 85.76, 88.33, 92.75, 102.02),
	('BANAT_511412', 'BANAT 511412 (TRIACTION TOO FRESH)', 'CASE', 91.48, 91.48, 94.22, 98.94, 108.83),
	('BANAT_511185', 'BANAT 511185 (TRIACTION TOO BRIGHT)', 'CASE', 91.48, 91.48, 94.22, 98.94, 108.83),
	('BANAT_522343', 'BANAT 522343 (TRIACTION WHITENESS)', 'CASE', 102.92, 102.92, 106.01, 111.31, 122.44),
	('BANAT_525689', 'BANAT 525689 (JR. HOUR GLASS)', 'CASE', 114.35, 114.35, 117.78, 123.67, 136.04),
	('BANAT_516181', 'BANAT 516181 (PRO 12540 ULTRASOFT)', 'CASE', 114.35, 114.35, 117.78, 123.67, 136.04),
	('BANAT_515825', 'BANAT 515825 (ULTRA WHITE BOXED)', 'CASE', 142.94, 142.94, 147.23, 154.59, 170.05),
	('BANAT_515665', 'BANAT 515665 (PRO 6240 2 PACK)', 'CASE', 142.94, 142.94, 147.23, 154.59, 170.05);


--
-- Data for Name: stg_confectionery_5_margin; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO "public"."stg_confectionery_5_margin" ("product_name", "mrp", "pcs_per_jar", "jar_per_carton", "base_price", "cf_price", "ss_price", "dbr_price", "retail_price", "created_at", "sku") VALUES
	('Choco Eclairs', NULL, 220, 16, 111.88, 111.88, 115.24, 121, 135.52, '2025-12-29 07:44:03.480817+00', 'CONF-CHOCO-ECLAIRS'),
	('Milk Eclairs', NULL, 220, 16, 111.88, 111.88, 115.24, 121, 135.52, '2025-12-29 07:44:03.480817+00', 'CONF-MILK-ECLAIRS'),
	('Coconut Candy', NULL, 220, 16, 111.88, 111.88, 115.24, 121, 135.52, '2025-12-29 07:44:03.480817+00', 'CONF-COCONUT-CANDY'),
	('Coffee Candy', NULL, 220, 16, 111.88, 111.88, 115.24, 121, 135.52, '2025-12-29 07:44:03.480817+00', 'CONF-COFFEE-CANDY'),
	('Imli Goli', NULL, 220, 16, 111.88, 111.88, 115.24, 121, 135.52, '2025-12-29 07:44:03.480817+00', 'CONF-IMLI-GOLI'),
	('Mango Candy', NULL, 220, 16, 111.88, 111.88, 115.24, 121, 135.52, '2025-12-29 07:44:03.480817+00', 'CONF-MANGO-CANDY'),
	('Hearties', NULL, 220, 16, 111.88, 111.88, 115.24, 121, 135.52, '2025-12-29 07:44:03.480817+00', 'CONF-HEARTIES'),
	('Coco Bite', NULL, 220, 16, 118, 118, 121.54, 127.62, 142.93, '2025-12-29 07:44:03.480817+00', 'CONF-COCO-BITE'),
	('Coffee Time', NULL, 220, 16, 118, 118, 121.54, 127.62, 142.93, '2025-12-29 07:44:03.480817+00', 'CONF-COFFEE-TIME'),
	('Juicy Strawberry', NULL, 220, 16, 118, 118, 121.54, 127.62, 142.93, '2025-12-29 07:44:03.480817+00', 'CONF-JUICY-STRAWBERRY'),
	('Lollipop ₹2', NULL, 100, 16, 92.46, 92.46, 95.23, 100, 112, '2025-12-29 07:44:03.480817+00', 'CONF-LOLLIPOP-2'),
	('Lollipop ₹5', NULL, 50, 16, 114.65, 114.65, 118.09, 123.99, 138.87, '2025-12-29 07:44:03.480817+00', 'CONF-LOLLIPOP-5'),
	('Lollipop Pillow Pouch', NULL, 60, 12, 165.11, 165.11, 170.06, 178.57, 200, '2025-12-29 07:44:03.480817+00', 'CONF-LOLLIPOP-PILLOW-POUCH'),
	('Lollipop ₹10', NULL, 50, 6, 272.76, 272.76, 280.94, 294.99, 330.39, '2025-12-29 07:44:03.480817+00', 'CONF-LOLLIPOP-10'),
	('Fruit Lollipop', NULL, 50, 6, 286.63, 286.63, 295.23, 309.99, 347.19, '2025-12-29 07:44:03.480817+00', 'CONF-FRUIT-LOLLIPOP'),
	('Jelly ₹100', NULL, NULL, 30, 55.47, 55.47, 57.13, 59.99, 67.19, '2025-12-29 07:44:03.480817+00', 'CONF-JELLY-100'),
	('Jelly ₹300', NULL, 150, 9, 165.11, 165.11, 170.06, 178.57, 200, '2025-12-29 07:44:03.480817+00', 'CONF-JELLY-300'),
	('Mint Ball Candy', NULL, 200, 20, 119.04, 119.04, 122.61, 128.74, 144.19, '2025-12-29 07:44:03.480817+00', 'CONF-MINT-BALL-CANDY'),
	('Mix Fruit Ball Candy', NULL, 200, 20, 119.04, 119.04, 122.61, 128.74, 144.19, '2025-12-29 07:44:03.480817+00', 'CONF-MIX-FRUIT-BALL-CANDY'),
	('Jelly Lollipop', NULL, 50, 8, 300.2, 300.2, 309.21, 324.67, 363.63, '2025-12-29 07:44:03.480817+00', 'CONF-JELLY-LOLLIPOP'),
	('Enrich Vanilla Jar', NULL, 150, 16, 167.31, 167.31, 172.33, 180.95, 202.66, '2025-12-29 07:44:03.480817+00', 'CONF-ENRICH-VANILLA-JAR'),
	('Enrich Strawberry Jar', NULL, 150, 16, 167.31, 167.31, 172.33, 180.95, 202.66, '2025-12-29 07:44:03.480817+00', 'CONF-ENRICH-STRAWBERRY-JAR'),
	('Enrich Kunafa Jar', NULL, 150, 16, 167.31, 167.31, 172.33, 180.95, 202.66, '2025-12-29 07:44:03.480817+00', 'CONF-ENRICH-KUNAFA-JAR'),
	('Enrich Orange Jar', NULL, 150, 16, 167.31, 167.31, 172.33, 180.95, 202.66, '2025-12-29 07:44:03.480817+00', 'CONF-ENRICH-ORANGE-JAR'),
	('Enrich Vanilla Pouch', NULL, 100, 24, 112.07, 112.07, 115.43, 121.2, 135.74, '2025-12-29 07:44:03.480817+00', 'CONF-ENRICH-VANILLA-POUCH'),
	('Enrich Strawberry Pouch', NULL, 100, 24, 112.07, 112.07, 115.43, 121.2, 135.74, '2025-12-29 07:44:03.480817+00', 'CONF-ENRICH-STRAWBERRY-POUCH');


--
-- Data for Name: stg_confectionery_7_margin; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO "public"."stg_confectionery_7_margin" ("product_name", "sku", "price_uom_code", "cf_price", "ss_price", "dbr_price", "retail_price", "pcs_per_jar", "jar_per_carton", "created_at") VALUES
	('Choco Eclairs', 'CONF-CHOCO-ECLAIRS', 'JAR', 110.6, 113.92, 121.89, 136.51, 220.0, 16.0, '2025-12-30 12:34:48.265738+00'),
	('Milk Eclairs', 'CONF-MILK-ECLAIRS', 'JAR', 110.6, 113.92, 121.89, 136.51, 220.0, 16.0, '2025-12-30 12:34:48.265738+00'),
	('Coconut Candy', 'CONF-COCONUT-CANDY', 'JAR', 110.6, 113.92, 121.89, 136.51, 220.0, 16.0, '2025-12-30 12:34:48.265738+00'),
	('Coffee Candy', 'CONF-COFFEE-CANDY', 'JAR', 110.6, 113.92, 121.89, 136.51, 220.0, 16.0, '2025-12-30 12:34:48.265738+00'),
	('Imli Goli', 'CONF-IMLI-GOLI', 'JAR', 110.6, 113.92, 121.89, 136.51, 220.0, 16.0, '2025-12-30 12:34:48.265738+00'),
	('Mango Candy', 'CONF-MANGO-CANDY', 'JAR', 110.6, 113.92, 121.89, 136.51, 220.0, 16.0, '2025-12-30 12:34:48.265738+00'),
	('Hearties', 'CONF-HEARTIES', 'JAR', 110.6, 113.92, 121.89, 136.51, 220.0, 16.0, '2025-12-30 12:34:48.265738+00'),
	('Coco Bite', 'CONF-COCO-BITE', 'JAR', 115.79, 119.26, 127.61, 142.92, 220.0, 16.0, '2025-12-30 12:34:48.265738+00'),
	('Coffee Time', 'CONF-COFFEE-TIME', 'JAR', 115.79, 119.26, 127.61, 142.92, 220.0, 16.0, '2025-12-30 12:34:48.265738+00'),
	('Juicy Strawberry', 'CONF-JUICY-STRAWBERRY', 'JAR', 115.79, 119.26, 127.61, 142.92, 220.0, 16.0, '2025-12-30 12:34:48.265738+00'),
	('Lollipop Pillow Pouch', 'CONF-LOLLIPOP-PILLOW-POUCH', 'JAR', 162.02, 166.88, 178.56, 200.99, 60.0, 12.0, '2025-12-30 12:34:48.265738+00'),
	('Fruit Lollipop', 'CONF-FRUIT-LOLLIPOP', 'JAR', 280.84, 289.27, 309.52, 346.66, 50.0, 6.0, '2025-12-30 12:34:48.265738+00'),
	('Mint Ball Candy', 'CONF-MINT-BALL-CANDY', 'JAR', 117.52, 121.05, 129.52, 145.06, 200.0, 20.0, '2025-12-30 12:34:48.265738+00'),
	('Mix Fruit Ball Candy', 'CONF-MIX-FRUIT-BALL-CANDY', 'JAR', 117.52, 121.05, 129.52, 145.06, 200.0, 20.0, '2025-12-30 12:34:48.265738+00'),
	('Jelly Lollipop', 'CONF-JELLY-LOLLIPOP', 'JAR', 294.59, 303.43, 324.67, 363.63, 50.0, 8.0, '2025-12-30 12:34:48.265738+00'),
	('Enrich Vanilla Jar', 'CONF-ENRICH-VANILLA-JAR', 'JAR', 164.18, 169.11, 180.95, 202.66, 150.0, 16.0, '2025-12-30 12:34:48.265738+00'),
	('Enrich Strawberry Jar', 'CONF-ENRICH-STRAWBERRY-JAR', 'JAR', 164.18, 169.11, 180.95, 202.66, 150.0, 16.0, '2025-12-30 12:34:48.265738+00'),
	('Enrich Orange Jar', 'CONF-ENRICH-ORANGE-JAR', 'JAR', 164.18, 169.11, 180.95, 202.66, 150.0, 16.0, '2025-12-30 12:34:48.265738+00'),
	('Enrich Vanilla Pouch', 'CONF-ENRICH-VANILLA-POUCH', 'JAR', 109.74, 113.03, 120.94, 135.45, 100.0, 24.0, '2025-12-30 12:34:48.265738+00'),
	('Enrich Strawberry Pouch', 'CONF-ENRICH-STRAWBERRY-POUCH', 'JAR', 109.74, 113.03, 120.94, 135.45, 100.0, 24.0, '2025-12-30 12:34:48.265738+00'),
	('Jelly ₹100', 'CONF-JELLY-100', 'JAR', 54.43, 56.06, 59.99, 67.19, NULL, 30.0, '2025-12-31 06:15:07.738881+00'),
	('Jelly ₹300', 'CONF-JELLY-300', 'JAR', 162.02, 166.88, 178.56, 200.99, 150.0, 9.0, '2025-12-31 06:15:07.738881+00'),
	('Lollipop ₹10', 'CONF-LOLLIPOP-10', 'JAR', 267.88, 275.92, 295.24, 330.67, 50.0, 6.0, '2025-12-31 06:15:07.738881+00'),
	('Lollipop ₹2', 'CONF-LOLLIPOP-2', 'JAR', 90.73, 93.45, 99.99, 111.99, 100.0, 16.0, '2025-12-31 06:15:07.738881+00'),
	('Lollipop ₹5', 'CONF-LOLLIPOP-5', 'JAR', 113.2, 116.6, 124.76, 139.73, 50.0, 16.0, '2025-12-31 06:15:07.738881+00'),
	('Enrich Kunafa Jar', 'CONF-ENRICH-KUNAFA-JAR', 'JAR', 164.18, 169.11, 180.95, 202.66, 150.0, 16.0, '2025-12-31 06:21:06.745443+00');


--
-- Data for Name: stg_confectionery_7_margin_raw; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO "public"."stg_confectionery_7_margin_raw" ("product_name", "base_price", "cf_price", "ss_price", "dbr_price", "retail_price", "pcs_per_jar", "jar_per_cartoon", "created_at") VALUES
	('Choco Eclairs', 110.6, 110.6, 113.92, 121.89, 136.51, 220.0, 16.0, '2025-12-30 12:34:48.265738+00'),
	('Milk Eclairs', 110.6, 110.6, 113.92, 121.89, 136.51, 220.0, 16.0, '2025-12-30 12:34:48.265738+00'),
	('Coconut Candy', 110.6, 110.6, 113.92, 121.89, 136.51, 220.0, 16.0, '2025-12-30 12:34:48.265738+00'),
	('Coffee Candy', 110.6, 110.6, 113.92, 121.89, 136.51, 220.0, 16.0, '2025-12-30 12:34:48.265738+00'),
	('Imli Goli', 110.6, 110.6, 113.92, 121.89, 136.51, 220.0, 16.0, '2025-12-30 12:34:48.265738+00'),
	('Mango Candy', 110.6, 110.6, 113.92, 121.89, 136.51, 220.0, 16.0, '2025-12-30 12:34:48.265738+00'),
	('Hearties', 110.6, 110.6, 113.92, 121.89, 136.51, 220.0, 16.0, '2025-12-30 12:34:48.265738+00'),
	('Coco Bite', 115.79, 115.79, 119.26, 127.61, 142.92, 220.0, 16.0, '2025-12-30 12:34:48.265738+00'),
	('Coffee Time', 115.79, 115.79, 119.26, 127.61, 142.92, 220.0, 16.0, '2025-12-30 12:34:48.265738+00'),
	('Juicy Strawberry', 115.79, 115.79, 119.26, 127.61, 142.92, 220.0, 16.0, '2025-12-30 12:34:48.265738+00'),
	('Lollipop Pillow Pouch', 162.02, 162.02, 166.88, 178.56, 200.99, 60.0, 12.0, '2025-12-30 12:34:48.265738+00'),
	('Fruit Lollipop', 280.84, 280.84, 289.27, 309.52, 346.66, 50.0, 6.0, '2025-12-30 12:34:48.265738+00'),
	('Mint Ball Candy', 117.52, 117.52, 121.05, 129.52, 145.06, 200.0, 20.0, '2025-12-30 12:34:48.265738+00'),
	('Mix Fruit Ball Candy', 117.52, 117.52, 121.05, 129.52, 145.06, 200.0, 20.0, '2025-12-30 12:34:48.265738+00'),
	('Jelly Lollipop', 294.59, 294.59, 303.43, 324.67, 363.63, 50.0, 8.0, '2025-12-30 12:34:48.265738+00'),
	('Enrich Vanilla Jar', 164.18, 164.18, 169.11, 180.95, 202.66, 150.0, 16.0, '2025-12-30 12:34:48.265738+00'),
	('Enrich Strawberry Jar', 164.18, 164.18, 169.11, 180.95, 202.66, 150.0, 16.0, '2025-12-30 12:34:48.265738+00'),
	('Enrich Orange Jar', 164.18, 164.18, 169.11, 180.95, 202.66, 150.0, 16.0, '2025-12-30 12:34:48.265738+00'),
	('Enrich Vanilla Pouch', 109.74, 109.74, 113.03, 120.94, 135.45, 100.0, 24.0, '2025-12-30 12:34:48.265738+00'),
	('Enrich Strawberry Pouch', 109.74, 109.74, 113.03, 120.94, 135.45, 100.0, 24.0, '2025-12-30 12:34:48.265738+00'),
	('Jelly ₹100', 54.43, 54.43, 56.06, 59.99, 67.19, NULL, 30.0, '2025-12-30 12:34:48.265738+00'),
	('Jelly ₹300', 162.02, 162.02, 166.88, 178.56, 200.99, 150.0, 9.0, '2025-12-30 12:34:48.265738+00'),
	('Lollipop ₹10', 267.88, 267.88, 275.92, 295.24, 330.67, 50.0, 6.0, '2025-12-30 12:34:48.265738+00'),
	('Lollipop ₹2', 90.73, 90.73, 93.45, 99.99, 111.99, 100.0, 16.0, '2025-12-30 12:34:48.265738+00'),
	('Lollipop ₹5', 113.2, 113.2, 116.6, 124.76, 139.73, 50.0, 16.0, '2025-12-30 12:34:48.265738+00'),
	('Enrich Kunafa Jar', 164.18, 164.18, 169.11, 180.95, 202.66, 150.0, 16.0, '2025-12-30 12:34:48.265738+00');


--
-- Data for Name: stg_confectionery_8_margin; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO "public"."stg_confectionery_8_margin" ("product_name", "sku", "price_uom_code", "cf_price", "ss_price", "dbr_price", "retail_price", "pcs_per_jar", "jar_per_carton", "created_at") VALUES
	('Choco Eclairs', 'CONF-CHOCO-ECLAIRS', 'JAR', 109.58, 112.87, 121.9, 136.52, NULL, NULL, '2025-12-31 07:19:14.386737+00'),
	('Milk Eclairs', 'CONF-MILK-ECLAIRS', 'JAR', 109.58, 112.87, 121.9, 136.52, NULL, NULL, '2025-12-31 07:19:14.386737+00'),
	('Coconut Candy', 'CONF-COCONUT-CANDY', 'JAR', 109.58, 112.87, 121.9, 136.52, NULL, NULL, '2025-12-31 07:19:14.386737+00'),
	('Coffee Candy', 'CONF-COFFEE-CANDY', 'JAR', 109.58, 112.87, 121.9, 136.52, NULL, NULL, '2025-12-31 07:19:14.386737+00'),
	('Imli Goli', 'CONF-IMLI-GOLI', 'JAR', 109.58, 112.87, 121.9, 136.52, NULL, NULL, '2025-12-31 07:19:14.386737+00'),
	('Mango Candy', 'CONF-MANGO-CANDY', 'JAR', 109.58, 112.87, 121.9, 136.52, NULL, NULL, '2025-12-31 07:19:14.386737+00'),
	('Hearties', 'CONF-HEARTIES', 'JAR', 109.58, 112.87, 121.9, 136.52, NULL, NULL, '2025-12-31 07:19:14.386737+00'),
	('Coco Bite', 'CONF-COCO-BITE', 'JAR', 114.28, 117.71, 127.13, 142.38, NULL, NULL, '2025-12-31 07:19:14.386737+00'),
	('Coffee Time', 'CONF-COFFEE-TIME', 'JAR', 114.28, 117.71, 127.13, 142.38, NULL, NULL, '2025-12-31 07:19:14.386737+00'),
	('Juicy strawberry', 'CONF-JUICY-STRAWBERRY', 'JAR', 114.28, 117.71, 127.13, 142.38, NULL, NULL, '2025-12-31 07:19:14.386737+00'),
	('Fruit Lollipop', 'CONF-FRUIT-LOLLIPOP', 'JAR', 278.24, 286.59, 309.51, 346.66, NULL, NULL, '2025-12-31 07:19:14.386737+00'),
	('Mint Ball Candy', 'CONF-MINT-BALL-CANDY', 'JAR', 116.43, 119.92, 129.52, 142.47, NULL, NULL, '2025-12-31 07:19:14.386737+00'),
	('Mix Fruit Ball Candy', 'CONF-MIX-FRUIT-BALL-CANDY', 'JAR', 116.43, 119.92, 129.52, 142.47, NULL, NULL, '2025-12-31 07:19:14.386737+00'),
	('Jelly Lollipop', 'CONF-JELLY-LOLLIPOP', 'JAR', 291.85, 300.61, 324.65, 357.12, NULL, NULL, '2025-12-31 07:19:14.386737+00'),
	('Enrich Vanilla Jar', 'CONF-ENRICH-VANILLA-JAR', 'JAR', 162.85, 167.74, 181.15, 199.27, NULL, NULL, '2025-12-31 07:19:14.386737+00'),
	('Enrich Strawberry Jar', 'CONF-ENRICH-STRAWBERRY-JAR', 'JAR', 162.85, 167.74, 181.15, 199.27, NULL, NULL, '2025-12-31 07:19:14.386737+00'),
	('Enrich Kunafa Jar', 'CONF-ENRICH-KUNAFA-JAR', 'JAR', 162.85, 167.74, 181.15, 199.27, NULL, NULL, '2025-12-31 07:19:14.386737+00'),
	('Enrich Orange Jar', 'CONF-ENRICH-ORANGE-JAR', 'JAR', 162.85, 167.74, 181.15, 199.27, NULL, NULL, '2025-12-31 07:19:14.386737+00'),
	('Enrich Vanilla pouch', 'CONF-ENRICH-VANILLA-POUCH', 'JAR', 108.09, 111.33, 120.24, 132.26, NULL, NULL, '2025-12-31 07:19:14.386737+00'),
	('Enrich Strawberry pouch', 'CONF-ENRICH-STRAWBERRY-POUCH', 'JAR', 108.09, 111.33, 120.24, 132.26, NULL, NULL, '2025-12-31 07:19:14.386737+00'),
	('Jelly ₹100', 'CONF-JELLY-100', 'JAR', 53.93, 55.55, 59.99, 67.19, NULL, NULL, '2025-12-31 07:44:33.179133+00'),
	('Jelly ₹300', 'CONF-JELLY-300', 'JAR', 160.52, 165.34, 178.56, 199.99, NULL, NULL, '2025-12-31 07:44:33.179133+00'),
	('Lollipop ₹2', 'CONF-LOLLIPOP-2', 'JAR', 89.89, 92.59, 99.99, 111.99, NULL, NULL, '2025-12-31 07:44:33.179133+00'),
	('Lollipop ₹5', 'CONF-LOLLIPOP-5', 'JAR', 112.15, 115.51, 124.76, 139.73, NULL, NULL, '2025-12-31 07:44:33.179133+00'),
	('Lollipop ₹10', 'CONF-LOLLIPOP-10', 'JAR', 265.4, 273.36, 295.23, 330.66, NULL, NULL, '2025-12-31 07:44:33.179133+00'),
	('Lollipop Pillow Pouch', 'CONF-LOLLIPOP-PILLOW-POUCH', 'JAR', 160.52, 165.34, 178.56, 199.99, NULL, NULL, '2025-12-31 07:44:33.179133+00');


--
-- Data for Name: stg_confectionery_8_margin_raw; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO "public"."stg_confectionery_8_margin_raw" ("product_name", "base_price", "cf_price", "ss_price", "dbr_price", "retail_price", "pcs_per_jar", "jar_per_cartoon", "created_at") VALUES
	('Choco Eclairs', NULL, 109.58, 112.87, 121.9, 136.52, NULL, NULL, '2025-12-31 07:19:14.386737+00'),
	('Milk Eclairs', NULL, 109.58, 112.87, 121.9, 136.52, NULL, NULL, '2025-12-31 07:19:14.386737+00'),
	('Coconut Candy', NULL, 109.58, 112.87, 121.9, 136.52, NULL, NULL, '2025-12-31 07:19:14.386737+00'),
	('Coffee Candy', NULL, 109.58, 112.87, 121.9, 136.52, NULL, NULL, '2025-12-31 07:19:14.386737+00'),
	('Imli Goli', NULL, 109.58, 112.87, 121.9, 136.52, NULL, NULL, '2025-12-31 07:19:14.386737+00'),
	('Mango Candy', NULL, 109.58, 112.87, 121.9, 136.52, NULL, NULL, '2025-12-31 07:19:14.386737+00'),
	('Hearties', NULL, 109.58, 112.87, 121.9, 136.52, NULL, NULL, '2025-12-31 07:19:14.386737+00'),
	('Coco Bite', NULL, 114.28, 117.71, 127.13, 142.38, NULL, NULL, '2025-12-31 07:19:14.386737+00'),
	('Coffee Time', NULL, 114.28, 117.71, 127.13, 142.38, NULL, NULL, '2025-12-31 07:19:14.386737+00'),
	('Juicy strawberry', NULL, 114.28, 117.71, 127.13, 142.38, NULL, NULL, '2025-12-31 07:19:14.386737+00'),
	('Fruit Lollipop', NULL, 278.24, 286.59, 309.51, 346.66, NULL, NULL, '2025-12-31 07:19:14.386737+00'),
	('Mint Ball Candy', NULL, 116.43, 119.92, 129.52, 142.47, NULL, NULL, '2025-12-31 07:19:14.386737+00'),
	('Mix Fruit Ball Candy', NULL, 116.43, 119.92, 129.52, 142.47, NULL, NULL, '2025-12-31 07:19:14.386737+00'),
	('Jelly Lollipop', NULL, 291.85, 300.61, 324.65, 357.12, NULL, NULL, '2025-12-31 07:19:14.386737+00'),
	('Enrich Vanilla Jar', NULL, 162.85, 167.74, 181.15, 199.27, NULL, NULL, '2025-12-31 07:19:14.386737+00'),
	('Enrich Strawberry Jar', NULL, 162.85, 167.74, 181.15, 199.27, NULL, NULL, '2025-12-31 07:19:14.386737+00'),
	('Enrich Kunafa Jar', NULL, 162.85, 167.74, 181.15, 199.27, NULL, NULL, '2025-12-31 07:19:14.386737+00'),
	('Enrich Orange Jar', NULL, 162.85, 167.74, 181.15, 199.27, NULL, NULL, '2025-12-31 07:19:14.386737+00'),
	('Enrich Vanilla pouch', NULL, 108.09, 111.33, 120.24, 132.26, NULL, NULL, '2025-12-31 07:19:14.386737+00'),
	('Enrich Strawberry pouch', NULL, 108.09, 111.33, 120.24, 132.26, NULL, NULL, '2025-12-31 07:19:14.386737+00'),
	('Jelly ₹100', NULL, 53.93, 55.55, 59.99, 67.19, NULL, NULL, '2025-12-31 07:19:14.386737+00'),
	('Jelly ₹300', NULL, 160.52, 165.34, 178.56, 199.99, NULL, NULL, '2025-12-31 07:19:14.386737+00'),
	('Lollipop ₹2', NULL, 89.89, 92.59, 99.99, 111.99, NULL, NULL, '2025-12-31 07:19:14.386737+00'),
	('Lollipop ₹5', NULL, 112.15, 115.51, 124.76, 139.73, NULL, NULL, '2025-12-31 07:19:14.386737+00'),
	('Lollipop ₹10', NULL, 265.4, 273.36, 295.23, 330.66, NULL, NULL, '2025-12-31 07:19:14.386737+00'),
	('Lollipop Pillow Pouch', NULL, 160.52, 165.34, 178.56, 199.99, NULL, NULL, '2025-12-31 07:19:14.386737+00');


--
-- Data for Name: buckets; Type: TABLE DATA; Schema: storage; Owner: supabase_storage_admin
--



--
-- Data for Name: buckets_analytics; Type: TABLE DATA; Schema: storage; Owner: supabase_storage_admin
--



--
-- Data for Name: buckets_vectors; Type: TABLE DATA; Schema: storage; Owner: supabase_storage_admin
--



--
-- Data for Name: objects; Type: TABLE DATA; Schema: storage; Owner: supabase_storage_admin
--



--
-- Data for Name: s3_multipart_uploads; Type: TABLE DATA; Schema: storage; Owner: supabase_storage_admin
--



--
-- Data for Name: s3_multipart_uploads_parts; Type: TABLE DATA; Schema: storage; Owner: supabase_storage_admin
--



--
-- Data for Name: vector_indexes; Type: TABLE DATA; Schema: storage; Owner: supabase_storage_admin
--



--
-- Name: refresh_tokens_id_seq; Type: SEQUENCE SET; Schema: auth; Owner: supabase_auth_admin
--

SELECT pg_catalog.setval('"auth"."refresh_tokens_id_seq"', 375, true);


--
-- Name: invoice_number_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('"public"."invoice_number_seq"', 41, true);


--
-- Name: order_number_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('"public"."order_number_seq"', 185, true);


--
-- Name: receipt_no_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('"public"."receipt_no_seq"', 3, true);


--
-- PostgreSQL database dump complete
--

\unrestrict vN3MGK323fVskCz836eOocdGw0uF3loBUyEIl0gadjj0p3hqWjSn2wLUKIu9Xhq

RESET ALL;
