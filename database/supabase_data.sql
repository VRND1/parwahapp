
SET session_replication_role = replica;

--
-- PostgreSQL database dump
--

\restrict b1Qdo2VK7dDanKanwlI9jEn51CM05kyr2RMkaUKtsY3J3gafgIMnq1WzdvIrKmS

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
	('00000000-0000-0000-0000-000000000000', 'ed3d8364-36bd-4394-ad2e-a430c7d1e007', 'authenticated', 'authenticated', 'vrndasso@gmail.com', '$2a$10$F6U5Cy/zZygM8T666ZJcl.OQB4iPQJlOh01uGiP8QVSLsd.oDkXOi', '2026-02-17 11:04:04.354395+00', '2026-02-17 11:03:47.345297+00', '', NULL, '', NULL, '', '', NULL, '2026-02-17 11:04:04.358923+00', '{"provider": "email", "providers": ["email"]}', '{"email_verified": true}', NULL, '2026-02-17 11:03:47.319688+00', '2026-02-17 12:04:15.046231+00', NULL, NULL, '', '', NULL, '', 0, NULL, '', NULL, false, NULL, false),
	('00000000-0000-0000-0000-000000000000', '35655918-793c-464e-a7c7-dbce5e31b586', 'authenticated', 'authenticated', 'chintu123@gmail.com', '$2a$10$CnrAfrinf/i797p3sSwpke83iEXoBA7RqYzfi1i4YAdm1F8iJQh12', '2025-12-16 08:03:23.561712+00', NULL, '', NULL, '', NULL, '', '', NULL, '2026-01-20 05:24:03.530353+00', '{"provider": "email", "providers": ["email"]}', '{"sub": "35655918-793c-464e-a7c7-dbce5e31b586", "name": "Chintu", "email": "chintu123@gmail.com", "email_verified": true, "phone_verified": false}', NULL, '2025-12-16 08:03:23.532826+00', '2026-01-20 05:24:03.53392+00', NULL, NULL, '', '', NULL, '', 0, NULL, '', NULL, false, NULL, false),
	('00000000-0000-0000-0000-000000000000', '507ffe10-d495-44de-95d4-6a85d426e955', 'authenticated', 'authenticated', 'lucky123@gmail.com', '$2a$10$1X7JSCOM3FqTinNWnZmG.eqzjYon/2u9rwLXktG5ZHnwHAJxKNTM2', '2025-12-12 11:56:01.036998+00', NULL, '', NULL, 'f1863abaf1d6eebac5840f522ab5c4680aa8afe71955f190b6c2baa9', '2025-12-13 11:34:05.057823+00', '', '', NULL, '2026-02-28 06:54:44.426627+00', '{"provider": "email", "providers": ["email"]}', '{"email_verified": true}', NULL, '2025-12-12 11:56:01.013671+00', '2026-02-28 10:25:37.249599+00', NULL, NULL, '', '', NULL, '', 0, NULL, '', NULL, false, NULL, false),
	('00000000-0000-0000-0000-000000000000', 'e6327c2d-46b0-43d9-af90-55ec999837e9', 'authenticated', 'authenticated', 'bharath123@gmail.com', '$2a$10$exBRP3L/ggVmP2mvhYmnzOE7wuFAtA/5SVABB5pqzZ95kmrfxo1GK', '2025-12-23 11:45:09.88589+00', NULL, '', NULL, '', NULL, '', '', NULL, '2026-01-20 05:24:54.988038+00', '{"provider": "email", "providers": ["email"]}', '{"sub": "e6327c2d-46b0-43d9-af90-55ec999837e9", "name": "bharath", "email": "bharath123@gmail.com", "email_verified": true, "phone_verified": false}', NULL, '2025-12-23 11:45:09.837045+00', '2026-01-20 05:24:54.991608+00', NULL, NULL, '', '', NULL, '', 0, NULL, '', NULL, false, NULL, false),
	('00000000-0000-0000-0000-000000000000', 'fd13ec5f-f3be-4660-a946-fa62be29088e', 'authenticated', 'authenticated', 'akhil123@gmail.com', '$2a$10$ARjkWrg1M6CkOwesjnl/R.o/P9zugfFA02G.NFZBHMcpiTYZKAcQ2', '2025-12-17 09:49:31.758656+00', NULL, '', NULL, '', NULL, '', '', NULL, '2026-01-20 05:27:16.74358+00', '{"provider": "email", "providers": ["email"]}', '{"sub": "fd13ec5f-f3be-4660-a946-fa62be29088e", "name": "Akhil", "email": "akhil123@gmail.com", "email_verified": true, "phone_verified": false}', NULL, '2025-12-17 09:49:31.727784+00', '2026-01-20 05:27:16.754846+00', NULL, NULL, '', '', NULL, '', 0, NULL, '', NULL, false, NULL, false),
	('00000000-0000-0000-0000-000000000000', '655cefcb-e9a6-4cb0-b54e-35dae12ca0ec', 'authenticated', 'authenticated', 'yash1234@gmail.com', '$2a$10$UDgRdMhZ4YAf0KFg8KBw5u0K8SV5qip.SKRn.D2jujw7a3KF6TCMC', '2025-12-16 12:04:45.281724+00', NULL, '', NULL, '', NULL, '', '', NULL, '2026-01-20 05:33:20.723877+00', '{"provider": "email", "providers": ["email"]}', '{"sub": "655cefcb-e9a6-4cb0-b54e-35dae12ca0ec", "name": "yash", "email": "yash1234@gmail.com", "email_verified": true, "phone_verified": false}', NULL, '2025-12-16 12:04:45.2347+00', '2026-01-20 05:33:20.727909+00', NULL, NULL, '', '', NULL, '', 0, NULL, '', NULL, false, NULL, false),
	('00000000-0000-0000-0000-000000000000', 'cc984efb-3708-4e6a-855c-f0c6b5b2fe6b', 'authenticated', 'authenticated', 'akhilreddy@parwahfin', '$2a$10$oSsM5RCXR9WAUzG6lZMOeOcJUtmcqnE8Qg34/to0ZkuNm8tEeHlKa', '2026-02-27 06:50:15.492784+00', NULL, '', NULL, '', NULL, '', '', NULL, '2026-02-27 06:50:43.861228+00', '{"provider": "email", "providers": ["email"]}', '{"cart_data": [], "email_verified": true}', NULL, '2026-02-27 06:50:15.433363+00', '2026-02-27 11:14:03.414013+00', NULL, NULL, '', '', NULL, '', 0, NULL, '', NULL, false, NULL, false),
	('00000000-0000-0000-0000-000000000000', 'c5abfa56-f594-4353-8370-32ff347ae623', 'authenticated', 'authenticated', 'bharath@parwahfin', '$2a$10$awMpfcifIDNCB5RMhYYdA.zyMCAxCrGAd/cnVc8lMVzOkgpxe9HEy', '2026-02-19 11:22:50.556532+00', NULL, '', NULL, '', NULL, '', '', NULL, '2026-02-27 06:27:04.408102+00', '{"provider": "email", "providers": ["email"]}', '{"cart_data": [], "email_verified": true}', NULL, '2026-02-19 11:22:50.536806+00', '2026-02-28 10:31:38.718984+00', NULL, NULL, '', '', NULL, '', 0, NULL, '', NULL, false, NULL, false),
	('00000000-0000-0000-0000-000000000000', 'c0442f1f-0c4f-4936-84f4-34561dcb88ba', 'authenticated', 'authenticated', 'chintu1234@gmail.com', '$2a$10$Iy9.Xij1issGumexN.S4MOOcB.hHevM.RPHPcBxTbGgHwga60IDdO', '2026-02-21 07:59:40.201465+00', NULL, '', NULL, '', NULL, '', '', NULL, '2026-02-25 05:55:27.562874+00', '{"provider": "email", "providers": ["email"]}', '{"cart_data": [], "email_verified": true}', NULL, '2026-02-21 07:59:40.165822+00', '2026-02-28 10:43:25.123968+00', NULL, NULL, '', '', NULL, '', 0, NULL, '', NULL, false, NULL, false);


--
-- Data for Name: identities; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--

INSERT INTO "auth"."identities" ("provider_id", "user_id", "identity_data", "provider", "last_sign_in_at", "created_at", "updated_at", "id") VALUES
	('507ffe10-d495-44de-95d4-6a85d426e955', '507ffe10-d495-44de-95d4-6a85d426e955', '{"sub": "507ffe10-d495-44de-95d4-6a85d426e955", "email": "lucky123@gmail.com", "email_verified": false, "phone_verified": false}', 'email', '2025-12-12 11:56:01.025618+00', '2025-12-12 11:56:01.025681+00', '2025-12-12 11:56:01.025681+00', 'b20ca845-d422-49d7-88da-ff5198dbfa69'),
	('35655918-793c-464e-a7c7-dbce5e31b586', '35655918-793c-464e-a7c7-dbce5e31b586', '{"sub": "35655918-793c-464e-a7c7-dbce5e31b586", "name": "Chintu", "email": "chintu123@gmail.com", "email_verified": false, "phone_verified": false}', 'email', '2025-12-16 08:03:23.554533+00', '2025-12-16 08:03:23.554586+00', '2025-12-16 08:03:23.554586+00', 'cf256e59-300c-4565-afc9-64846c921850'),
	('655cefcb-e9a6-4cb0-b54e-35dae12ca0ec', '655cefcb-e9a6-4cb0-b54e-35dae12ca0ec', '{"sub": "655cefcb-e9a6-4cb0-b54e-35dae12ca0ec", "name": "yash", "email": "yash1234@gmail.com", "email_verified": false, "phone_verified": false}', 'email', '2025-12-16 12:04:45.274488+00', '2025-12-16 12:04:45.275196+00', '2025-12-16 12:04:45.275196+00', 'd28e0a5d-ca30-4e42-9b68-7a4f2cb1ea7f'),
	('fd13ec5f-f3be-4660-a946-fa62be29088e', 'fd13ec5f-f3be-4660-a946-fa62be29088e', '{"sub": "fd13ec5f-f3be-4660-a946-fa62be29088e", "name": "Akhil", "email": "akhil123@gmail.com", "email_verified": false, "phone_verified": false}', 'email', '2025-12-17 09:49:31.751702+00', '2025-12-17 09:49:31.751753+00', '2025-12-17 09:49:31.751753+00', 'd25bcda4-c2e9-4aeb-8dd5-c7a3fcbaa466'),
	('e6327c2d-46b0-43d9-af90-55ec999837e9', 'e6327c2d-46b0-43d9-af90-55ec999837e9', '{"sub": "e6327c2d-46b0-43d9-af90-55ec999837e9", "name": "bharath", "email": "bharath123@gmail.com", "email_verified": false, "phone_verified": false}', 'email', '2025-12-23 11:45:09.879022+00', '2025-12-23 11:45:09.879627+00', '2025-12-23 11:45:09.879627+00', 'a4f2f731-171f-4bbb-ab6e-9c22f5b8e56a'),
	('ed3d8364-36bd-4394-ad2e-a430c7d1e007', 'ed3d8364-36bd-4394-ad2e-a430c7d1e007', '{"sub": "ed3d8364-36bd-4394-ad2e-a430c7d1e007", "email": "vrndasso@gmail.com", "email_verified": true, "phone_verified": false}', 'email', '2026-02-17 11:03:47.337336+00', '2026-02-17 11:03:47.337384+00', '2026-02-17 11:03:47.337384+00', 'e3e79163-7bae-49e7-98af-6eae49b9c14e'),
	('c5abfa56-f594-4353-8370-32ff347ae623', 'c5abfa56-f594-4353-8370-32ff347ae623', '{"sub": "c5abfa56-f594-4353-8370-32ff347ae623", "email": "bharath@parwahfin", "email_verified": false, "phone_verified": false}', 'email', '2026-02-19 11:22:50.554879+00', '2026-02-19 11:22:50.554943+00', '2026-02-19 11:22:50.554943+00', 'd4c2d62c-a493-4dca-ba3f-80d89baa726e'),
	('c0442f1f-0c4f-4936-84f4-34561dcb88ba', 'c0442f1f-0c4f-4936-84f4-34561dcb88ba', '{"sub": "c0442f1f-0c4f-4936-84f4-34561dcb88ba", "email": "chintu1234@gmail.com", "email_verified": false, "phone_verified": false}', 'email', '2026-02-21 07:59:40.194426+00', '2026-02-21 07:59:40.1945+00', '2026-02-21 07:59:40.1945+00', 'c2f0528f-6b4b-479a-aec5-70e26f92800b'),
	('cc984efb-3708-4e6a-855c-f0c6b5b2fe6b', 'cc984efb-3708-4e6a-855c-f0c6b5b2fe6b', '{"sub": "cc984efb-3708-4e6a-855c-f0c6b5b2fe6b", "email": "akhilreddy@parwahfin", "email_verified": false, "phone_verified": false}', 'email', '2026-02-27 06:50:15.485163+00', '2026-02-27 06:50:15.485225+00', '2026-02-27 06:50:15.485225+00', '17d0e829-19a0-4656-86ba-9fb54d5b4ca7');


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
	('a8db0a5a-d33f-4940-9b88-7c5360beeb38', '507ffe10-d495-44de-95d4-6a85d426e955', '2026-02-28 06:34:40.627743+00', '2026-02-28 06:34:40.627743+00', NULL, 'aal1', NULL, NULL, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/145.0.0.0 Safari/537.36', '124.123.181.44', NULL, NULL, NULL, NULL, NULL),
	('d9e3e0fa-6bc0-4790-8ec9-a9d1b1d1b3e5', '507ffe10-d495-44de-95d4-6a85d426e955', '2026-02-28 05:49:53.321509+00', '2026-02-28 06:48:20.78323+00', NULL, 'aal1', NULL, '2026-02-28 06:48:20.783122', 'Mozilla/5.0 (iPhone; CPU iPhone OS 26_1_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/145.0.7632.108 Mobile/15E148 Safari/604.1', '124.123.181.44', NULL, NULL, NULL, NULL, NULL),
	('6d723df9-76ff-45fd-9d50-54965ce778e7', 'c5abfa56-f594-4353-8370-32ff347ae623', '2026-02-26 08:22:35.646826+00', '2026-02-26 09:34:26.459751+00', NULL, 'aal1', NULL, '2026-02-26 09:34:26.459654', 'okhttp/4.12.0', '124.123.180.110', NULL, NULL, NULL, NULL, NULL),
	('247226be-a0f3-4afd-9ff5-7e9fbf2ba882', 'cc984efb-3708-4e6a-855c-f0c6b5b2fe6b', '2026-02-27 06:50:43.862188+00', '2026-02-27 11:14:03.417291+00', NULL, 'aal1', NULL, '2026-02-27 11:14:03.417167', 'okhttp/4.12.0', '49.206.32.160', NULL, NULL, NULL, NULL, NULL),
	('5677a667-9317-4a6f-92d8-ecbe697c54d0', '507ffe10-d495-44de-95d4-6a85d426e955', '2026-02-28 06:54:44.42859+00', '2026-02-28 10:16:34.30812+00', NULL, 'aal1', NULL, '2026-02-28 10:16:34.308011', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/145.0.0.0 Safari/537.36', '124.123.181.44', NULL, NULL, NULL, NULL, NULL),
	('c4337b97-6589-4e1b-8a33-92dc18628bd5', 'c0442f1f-0c4f-4936-84f4-34561dcb88ba', '2026-02-21 08:00:20.284379+00', '2026-02-27 11:40:20.06846+00', NULL, 'aal1', NULL, '2026-02-27 11:40:20.067081', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/145.0.0.0 Safari/537.36', '49.206.32.160', NULL, NULL, NULL, NULL, NULL),
	('2da86da8-51f3-4d4a-9be3-bd74dfab263b', 'c5abfa56-f594-4353-8370-32ff347ae623', '2026-02-26 08:23:08.411018+00', '2026-02-28 10:19:01.730359+00', NULL, 'aal1', NULL, '2026-02-28 10:19:01.730258', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/145.0.0.0 Safari/537.36', '124.123.181.44', NULL, NULL, NULL, NULL, NULL),
	('2fbeab8e-28af-4963-934f-8138dd206187', '507ffe10-d495-44de-95d4-6a85d426e955', '2026-02-28 05:00:50.953921+00', '2026-02-28 10:25:37.253199+00', NULL, 'aal1', NULL, '2026-02-28 10:25:37.253105', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/145.0.0.0 Safari/537.36 Edg/145.0.0.0', '124.123.181.44', NULL, NULL, NULL, NULL, NULL),
	('5cec000d-c44d-43c0-b59f-438bd2a41cfa', 'c5abfa56-f594-4353-8370-32ff347ae623', '2026-02-27 06:27:04.410334+00', '2026-02-28 10:31:13.962676+00', NULL, 'aal1', NULL, '2026-02-28 10:31:13.962562', 'Expo/1017756 CFNetwork/3860.200.71 Darwin/25.1.0', '124.123.181.44', NULL, NULL, NULL, NULL, NULL),
	('783d014c-79b9-4f97-a2e3-ac1d789efafe', 'c0442f1f-0c4f-4936-84f4-34561dcb88ba', '2026-02-25 05:55:27.564103+00', '2026-02-28 10:43:25.129231+00', NULL, 'aal1', NULL, '2026-02-28 10:43:25.129119', 'okhttp/4.12.0', '124.123.181.44', NULL, NULL, NULL, NULL, NULL);


--
-- Data for Name: mfa_amr_claims; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--

INSERT INTO "auth"."mfa_amr_claims" ("session_id", "created_at", "updated_at", "authentication_method", "id") VALUES
	('c4337b97-6589-4e1b-8a33-92dc18628bd5', '2026-02-21 08:00:20.298148+00', '2026-02-21 08:00:20.298148+00', 'password', '712305c7-9feb-4ea7-a71d-b571b132da14'),
	('783d014c-79b9-4f97-a2e3-ac1d789efafe', '2026-02-25 05:55:27.588266+00', '2026-02-25 05:55:27.588266+00', 'password', '5e11b6cd-6300-4ef7-af6c-9109b8e60bf8'),
	('6d723df9-76ff-45fd-9d50-54965ce778e7', '2026-02-26 08:22:35.65713+00', '2026-02-26 08:22:35.65713+00', 'password', 'c1a99cdf-aeb1-4e25-a0be-6129e13ca2ca'),
	('2da86da8-51f3-4d4a-9be3-bd74dfab263b', '2026-02-26 08:23:08.414202+00', '2026-02-26 08:23:08.414202+00', 'password', 'e2ac204b-9889-41ac-9617-e685712a534b'),
	('5cec000d-c44d-43c0-b59f-438bd2a41cfa', '2026-02-27 06:27:04.465541+00', '2026-02-27 06:27:04.465541+00', 'password', '304a121e-ec81-4da8-a17b-3ae5f43d3949'),
	('247226be-a0f3-4afd-9ff5-7e9fbf2ba882', '2026-02-27 06:50:43.888953+00', '2026-02-27 06:50:43.888953+00', 'password', '447c4642-f3f8-40c1-bf93-12edea7551ed'),
	('2fbeab8e-28af-4963-934f-8138dd206187', '2026-02-28 05:00:51.031041+00', '2026-02-28 05:00:51.031041+00', 'password', 'a17f1561-2517-4220-a6d7-128b9b126a70'),
	('d9e3e0fa-6bc0-4790-8ec9-a9d1b1d1b3e5', '2026-02-28 05:49:53.383971+00', '2026-02-28 05:49:53.383971+00', 'password', '4c493114-f95f-4714-a8a3-93ad36e9dcba'),
	('a8db0a5a-d33f-4940-9b88-7c5360beeb38', '2026-02-28 06:34:40.671139+00', '2026-02-28 06:34:40.671139+00', 'password', 'c78a4133-2ef9-4e9d-81ba-a849ab47c0b4'),
	('5677a667-9317-4a6f-92d8-ecbe697c54d0', '2026-02-28 06:54:44.457562+00', '2026-02-28 06:54:44.457562+00', 'password', '33e5cf41-7e47-4b3a-b980-1ee1ae40fa95');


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
	('00000000-0000-0000-0000-000000000000', 549, 'vzc6pqwxxcvz', 'c0442f1f-0c4f-4936-84f4-34561dcb88ba', true, '2026-02-25 05:01:30.386502+00', '2026-02-25 06:02:31.726946+00', 'jilmcpvp7vpz', 'c4337b97-6589-4e1b-8a33-92dc18628bd5'),
	('00000000-0000-0000-0000-000000000000', 627, 'cnu5afrmqykj', '507ffe10-d495-44de-95d4-6a85d426e955', true, '2026-02-28 05:00:50.996812+00', '2026-02-28 06:19:00.696609+00', NULL, '2fbeab8e-28af-4963-934f-8138dd206187'),
	('00000000-0000-0000-0000-000000000000', 636, 'x565zgyj7fmq', '507ffe10-d495-44de-95d4-6a85d426e955', false, '2026-02-28 06:48:20.775647+00', '2026-02-28 06:48:20.775647+00', 'gsd43ozstojy', 'd9e3e0fa-6bc0-4790-8ec9-a9d1b1d1b3e5'),
	('00000000-0000-0000-0000-000000000000', 630, 'heuj7m5z5ohq', 'c5abfa56-f594-4353-8370-32ff347ae623', true, '2026-02-28 05:45:03.310089+00', '2026-02-28 06:50:55.376162+00', 'd7uq4wnsv6nt', '2da86da8-51f3-4d4a-9be3-bd74dfab263b'),
	('00000000-0000-0000-0000-000000000000', 633, 'ktgbn64k3ws5', 'c0442f1f-0c4f-4936-84f4-34561dcb88ba', true, '2026-02-28 06:23:04.413657+00', '2026-02-28 07:21:23.679747+00', 'iolufu3h2zfb', '783d014c-79b9-4f97-a2e3-ac1d789efafe'),
	('00000000-0000-0000-0000-000000000000', 489, 'qm6plfqjtbkg', 'c0442f1f-0c4f-4936-84f4-34561dcb88ba', true, '2026-02-21 08:00:20.291902+00', '2026-02-21 09:53:43.664445+00', NULL, 'c4337b97-6589-4e1b-8a33-92dc18628bd5'),
	('00000000-0000-0000-0000-000000000000', 639, 'agzx5otq7or6', '507ffe10-d495-44de-95d4-6a85d426e955', true, '2026-02-28 07:17:08.419539+00', '2026-02-28 08:15:15.29158+00', 'r74n7cfoy6uu', '2fbeab8e-28af-4963-934f-8138dd206187'),
	('00000000-0000-0000-0000-000000000000', 551, 'zh2q6oumye5j', 'c0442f1f-0c4f-4936-84f4-34561dcb88ba', true, '2026-02-25 05:55:27.582929+00', '2026-02-25 09:40:42.915422+00', NULL, '783d014c-79b9-4f97-a2e3-ac1d789efafe'),
	('00000000-0000-0000-0000-000000000000', 642, 'kafb5kvuopvh', '507ffe10-d495-44de-95d4-6a85d426e955', true, '2026-02-28 08:15:15.297405+00', '2026-02-28 09:23:39.065323+00', 'agzx5otq7or6', '2fbeab8e-28af-4963-934f-8138dd206187'),
	('00000000-0000-0000-0000-000000000000', 648, 'i7ohbilqapaw', '507ffe10-d495-44de-95d4-6a85d426e955', false, '2026-02-28 10:25:37.242357+00', '2026-02-28 10:25:37.242357+00', 'jg45n5rfu6dx', '2fbeab8e-28af-4963-934f-8138dd206187'),
	('00000000-0000-0000-0000-000000000000', 496, 'dcsle7ymmlti', 'c0442f1f-0c4f-4936-84f4-34561dcb88ba', true, '2026-02-21 09:53:43.665426+00', '2026-02-21 11:00:16.826391+00', 'qm6plfqjtbkg', 'c4337b97-6589-4e1b-8a33-92dc18628bd5'),
	('00000000-0000-0000-0000-000000000000', 645, 'wwihd4luvtsm', 'c0442f1f-0c4f-4936-84f4-34561dcb88ba', true, '2026-02-28 09:45:23.443939+00', '2026-02-28 10:43:25.10212+00', 'pczgz4t2e4pw', '783d014c-79b9-4f97-a2e3-ac1d789efafe'),
	('00000000-0000-0000-0000-000000000000', 555, '4drtj53hderh', 'c0442f1f-0c4f-4936-84f4-34561dcb88ba', true, '2026-02-25 07:00:49.758813+00', '2026-02-25 12:08:19.720392+00', '6g64dunza2xp', 'c4337b97-6589-4e1b-8a33-92dc18628bd5'),
	('00000000-0000-0000-0000-000000000000', 565, 'zfzt7jglnn25', 'c0442f1f-0c4f-4936-84f4-34561dcb88ba', true, '2026-02-25 12:07:29.900889+00', '2026-02-26 04:46:45.501229+00', 'pxzltvlwzjiw', '783d014c-79b9-4f97-a2e3-ac1d789efafe'),
	('00000000-0000-0000-0000-000000000000', 588, 'ylv6jx6s63na', 'c5abfa56-f594-4353-8370-32ff347ae623', false, '2026-02-26 09:34:26.456066+00', '2026-02-26 09:34:26.456066+00', 'hoo2tctmszql', '6d723df9-76ff-45fd-9d50-54965ce778e7'),
	('00000000-0000-0000-0000-000000000000', 585, 'zc5robhh7spl', 'c0442f1f-0c4f-4936-84f4-34561dcb88ba', true, '2026-02-26 08:54:10.772763+00', '2026-02-26 10:04:30.806614+00', '6msll2v25gxo', '783d014c-79b9-4f97-a2e3-ac1d789efafe'),
	('00000000-0000-0000-0000-000000000000', 536, '2kgxvcy4otce', 'c0442f1f-0c4f-4936-84f4-34561dcb88ba', true, '2026-02-24 05:45:58.258338+00', '2026-02-24 07:27:05.724925+00', 'udp7czmhnabl', 'c4337b97-6589-4e1b-8a33-92dc18628bd5'),
	('00000000-0000-0000-0000-000000000000', 594, 'k5klj47wmw4t', 'c0442f1f-0c4f-4936-84f4-34561dcb88ba', true, '2026-02-27 05:06:16.098662+00', '2026-02-27 06:04:17.644043+00', 'sqbg7qkjx5xq', '783d014c-79b9-4f97-a2e3-ac1d789efafe'),
	('00000000-0000-0000-0000-000000000000', 597, 'seb2zh3ekb2k', 'c5abfa56-f594-4353-8370-32ff347ae623', true, '2026-02-27 06:27:04.447389+00', '2026-02-27 07:25:26.350414+00', NULL, '5cec000d-c44d-43c0-b59f-438bd2a41cfa'),
	('00000000-0000-0000-0000-000000000000', 599, 'jl47ku7onyvd', 'c0442f1f-0c4f-4936-84f4-34561dcb88ba', true, '2026-02-27 07:02:54.738255+00', '2026-02-27 08:00:56.531632+00', 'd3ej7dwpaajm', '783d014c-79b9-4f97-a2e3-ac1d789efafe'),
	('00000000-0000-0000-0000-000000000000', 602, 'sb36yv2wejcj', 'cc984efb-3708-4e6a-855c-f0c6b5b2fe6b', true, '2026-02-27 07:48:57.661245+00', '2026-02-27 10:16:01.505264+00', 'g5bf6zaht2vp', '247226be-a0f3-4afd-9ff5-7e9fbf2ba882'),
	('00000000-0000-0000-0000-000000000000', 606, 'uastkohvegdo', 'c0442f1f-0c4f-4936-84f4-34561dcb88ba', true, '2026-02-27 09:34:24.383104+00', '2026-02-27 10:32:29.152918+00', 'crbmu7dvktua', '783d014c-79b9-4f97-a2e3-ac1d789efafe'),
	('00000000-0000-0000-0000-000000000000', 608, '3btwewxsziia', 'c5abfa56-f594-4353-8370-32ff347ae623', true, '2026-02-27 09:53:35.451496+00', '2026-02-27 11:13:22.988724+00', '643silispto6', '2da86da8-51f3-4d4a-9be3-bd74dfab263b'),
	('00000000-0000-0000-0000-000000000000', 612, 'yxv7cu3lhynl', 'c5abfa56-f594-4353-8370-32ff347ae623', true, '2026-02-27 10:39:25.120007+00', '2026-02-27 11:37:30.122626+00', 'lwvb7o5yoyjc', '5cec000d-c44d-43c0-b59f-438bd2a41cfa'),
	('00000000-0000-0000-0000-000000000000', 566, '45bkxjzwysmv', 'c0442f1f-0c4f-4936-84f4-34561dcb88ba', true, '2026-02-25 12:08:19.72077+00', '2026-02-27 11:40:20.051267+00', '4drtj53hderh', 'c4337b97-6589-4e1b-8a33-92dc18628bd5'),
	('00000000-0000-0000-0000-000000000000', 628, 'iolufu3h2zfb', 'c0442f1f-0c4f-4936-84f4-34561dcb88ba', true, '2026-02-28 05:24:48.549174+00', '2026-02-28 06:23:04.412799+00', 'cyki2aodxgla', '783d014c-79b9-4f97-a2e3-ac1d789efafe'),
	('00000000-0000-0000-0000-000000000000', 631, 'gsd43ozstojy', '507ffe10-d495-44de-95d4-6a85d426e955', true, '2026-02-28 05:49:53.359632+00', '2026-02-28 06:48:20.762911+00', NULL, 'd9e3e0fa-6bc0-4790-8ec9-a9d1b1d1b3e5'),
	('00000000-0000-0000-0000-000000000000', 554, '6g64dunza2xp', 'c0442f1f-0c4f-4936-84f4-34561dcb88ba', true, '2026-02-25 06:02:31.727957+00', '2026-02-25 07:00:49.745057+00', 'vzc6pqwxxcvz', 'c4337b97-6589-4e1b-8a33-92dc18628bd5'),
	('00000000-0000-0000-0000-000000000000', 634, 'hyefntemqwdv', 'c5abfa56-f594-4353-8370-32ff347ae623', true, '2026-02-28 06:24:40.397857+00', '2026-02-28 07:39:17.62881+00', 'symjk7pj6cbi', '5cec000d-c44d-43c0-b59f-438bd2a41cfa'),
	('00000000-0000-0000-0000-000000000000', 640, 'pczgz4t2e4pw', 'c0442f1f-0c4f-4936-84f4-34561dcb88ba', true, '2026-02-28 07:21:23.681806+00', '2026-02-28 09:45:23.441322+00', 'ktgbn64k3ws5', '783d014c-79b9-4f97-a2e3-ac1d789efafe'),
	('00000000-0000-0000-0000-000000000000', 643, '47xdafaahi4v', '507ffe10-d495-44de-95d4-6a85d426e955', true, '2026-02-28 09:17:11.196512+00', '2026-02-28 10:16:34.295346+00', '2zsz5rqzodg6', '5677a667-9317-4a6f-92d8-ecbe697c54d0'),
	('00000000-0000-0000-0000-000000000000', 560, 'j2lwy4zfjnuo', 'c0442f1f-0c4f-4936-84f4-34561dcb88ba', true, '2026-02-25 09:40:42.919293+00', '2026-02-25 10:58:59.479477+00', 'zh2q6oumye5j', '783d014c-79b9-4f97-a2e3-ac1d789efafe'),
	('00000000-0000-0000-0000-000000000000', 646, 'oqezm2bccham', '507ffe10-d495-44de-95d4-6a85d426e955', false, '2026-02-28 10:16:34.298888+00', '2026-02-28 10:16:34.298888+00', '47xdafaahi4v', '5677a667-9317-4a6f-92d8-ecbe697c54d0'),
	('00000000-0000-0000-0000-000000000000', 637, 'y4jqbqt5lnpc', 'c5abfa56-f594-4353-8370-32ff347ae623', true, '2026-02-28 06:50:55.381043+00', '2026-02-28 10:19:01.726748+00', 'heuj7m5z5ohq', '2da86da8-51f3-4d4a-9be3-bd74dfab263b'),
	('00000000-0000-0000-0000-000000000000', 649, 'ztaprqpnfxz7', 'c5abfa56-f594-4353-8370-32ff347ae623', false, '2026-02-28 10:31:13.952004+00', '2026-02-28 10:31:13.952004+00', 'cy7yoyjsmist', '5cec000d-c44d-43c0-b59f-438bd2a41cfa'),
	('00000000-0000-0000-0000-000000000000', 501, 'jaeus2qgnr4t', 'c0442f1f-0c4f-4936-84f4-34561dcb88ba', true, '2026-02-21 11:00:16.835159+00', '2026-02-23 06:32:25.662988+00', 'dcsle7ymmlti', 'c4337b97-6589-4e1b-8a33-92dc18628bd5'),
	('00000000-0000-0000-0000-000000000000', 562, 'pxzltvlwzjiw', 'c0442f1f-0c4f-4936-84f4-34561dcb88ba', true, '2026-02-25 10:58:59.480513+00', '2026-02-25 12:07:29.896654+00', 'j2lwy4zfjnuo', '783d014c-79b9-4f97-a2e3-ac1d789efafe'),
	('00000000-0000-0000-0000-000000000000', 514, 'ucuwiipikdtq', 'c0442f1f-0c4f-4936-84f4-34561dcb88ba', true, '2026-02-23 06:32:25.666881+00', '2026-02-23 07:30:40.664769+00', 'jaeus2qgnr4t', 'c4337b97-6589-4e1b-8a33-92dc18628bd5'),
	('00000000-0000-0000-0000-000000000000', 520, 'o6kusjdsbsiz', 'c0442f1f-0c4f-4936-84f4-34561dcb88ba', true, '2026-02-23 07:30:40.665677+00', '2026-02-23 09:03:05.975787+00', 'ucuwiipikdtq', 'c4337b97-6589-4e1b-8a33-92dc18628bd5'),
	('00000000-0000-0000-0000-000000000000', 569, 'vgw37hyn33ol', 'c0442f1f-0c4f-4936-84f4-34561dcb88ba', true, '2026-02-26 04:46:45.524133+00', '2026-02-26 05:45:08.213824+00', 'zfzt7jglnn25', '783d014c-79b9-4f97-a2e3-ac1d789efafe'),
	('00000000-0000-0000-0000-000000000000', 522, 'cy4yxrhtfyzb', 'c0442f1f-0c4f-4936-84f4-34561dcb88ba', true, '2026-02-23 09:03:05.979784+00', '2026-02-23 10:31:14.197139+00', 'o6kusjdsbsiz', 'c4337b97-6589-4e1b-8a33-92dc18628bd5'),
	('00000000-0000-0000-0000-000000000000', 573, '7c7xvgntnfdv', 'c0442f1f-0c4f-4936-84f4-34561dcb88ba', true, '2026-02-26 05:45:08.214939+00', '2026-02-26 06:43:14.217726+00', 'vgw37hyn33ol', '783d014c-79b9-4f97-a2e3-ac1d789efafe'),
	('00000000-0000-0000-0000-000000000000', 526, 't2rxy5uvbbif', 'c0442f1f-0c4f-4936-84f4-34561dcb88ba', true, '2026-02-23 10:31:14.202325+00', '2026-02-23 11:33:48.535646+00', 'cy4yxrhtfyzb', 'c4337b97-6589-4e1b-8a33-92dc18628bd5'),
	('00000000-0000-0000-0000-000000000000', 529, 'mzy5dqjt7wul', 'c0442f1f-0c4f-4936-84f4-34561dcb88ba', true, '2026-02-23 11:33:48.536497+00', '2026-02-24 04:47:57.116147+00', 't2rxy5uvbbif', 'c4337b97-6589-4e1b-8a33-92dc18628bd5'),
	('00000000-0000-0000-0000-000000000000', 579, '6msll2v25gxo', 'c0442f1f-0c4f-4936-84f4-34561dcb88ba', true, '2026-02-26 06:43:14.223923+00', '2026-02-26 08:54:10.767806+00', '7c7xvgntnfdv', '783d014c-79b9-4f97-a2e3-ac1d789efafe'),
	('00000000-0000-0000-0000-000000000000', 533, 'udp7czmhnabl', 'c0442f1f-0c4f-4936-84f4-34561dcb88ba', true, '2026-02-24 04:47:57.117133+00', '2026-02-24 05:45:58.257518+00', 'mzy5dqjt7wul', 'c4337b97-6589-4e1b-8a33-92dc18628bd5'),
	('00000000-0000-0000-0000-000000000000', 584, 'arefynmp6h7z', 'c5abfa56-f594-4353-8370-32ff347ae623', true, '2026-02-26 08:23:08.412828+00', '2026-02-26 09:32:16.923658+00', NULL, '2da86da8-51f3-4d4a-9be3-bd74dfab263b'),
	('00000000-0000-0000-0000-000000000000', 583, 'hoo2tctmszql', 'c5abfa56-f594-4353-8370-32ff347ae623', true, '2026-02-26 08:22:35.653349+00', '2026-02-26 09:34:26.455693+00', NULL, '6d723df9-76ff-45fd-9d50-54965ce778e7'),
	('00000000-0000-0000-0000-000000000000', 539, 'tqzgc6qeoy2c', 'c0442f1f-0c4f-4936-84f4-34561dcb88ba', true, '2026-02-24 07:27:05.73786+00', '2026-02-24 09:01:24.887979+00', '2kgxvcy4otce', 'c4337b97-6589-4e1b-8a33-92dc18628bd5'),
	('00000000-0000-0000-0000-000000000000', 541, 'bijbwgnrijf4', 'c0442f1f-0c4f-4936-84f4-34561dcb88ba', true, '2026-02-24 09:01:24.894611+00', '2026-02-24 10:03:08.382679+00', 'tqzgc6qeoy2c', 'c4337b97-6589-4e1b-8a33-92dc18628bd5'),
	('00000000-0000-0000-0000-000000000000', 586, 'ukhhb7bjjfzn', 'c5abfa56-f594-4353-8370-32ff347ae623', true, '2026-02-26 09:32:16.927012+00', '2026-02-26 10:55:33.140655+00', 'arefynmp6h7z', '2da86da8-51f3-4d4a-9be3-bd74dfab263b'),
	('00000000-0000-0000-0000-000000000000', 543, 'mxu4fe7bpij6', 'c0442f1f-0c4f-4936-84f4-34561dcb88ba', true, '2026-02-24 10:03:08.386689+00', '2026-02-24 11:01:18.528728+00', 'bijbwgnrijf4', 'c4337b97-6589-4e1b-8a33-92dc18628bd5'),
	('00000000-0000-0000-0000-000000000000', 545, 'jilmcpvp7vpz', 'c0442f1f-0c4f-4936-84f4-34561dcb88ba', true, '2026-02-24 11:01:18.537276+00', '2026-02-25 05:01:30.38537+00', 'mxu4fe7bpij6', 'c4337b97-6589-4e1b-8a33-92dc18628bd5'),
	('00000000-0000-0000-0000-000000000000', 589, 'sqbg7qkjx5xq', 'c0442f1f-0c4f-4936-84f4-34561dcb88ba', true, '2026-02-26 10:04:30.813388+00', '2026-02-27 05:06:16.0961+00', 'zc5robhh7spl', '783d014c-79b9-4f97-a2e3-ac1d789efafe'),
	('00000000-0000-0000-0000-000000000000', 595, 'd3ej7dwpaajm', 'c0442f1f-0c4f-4936-84f4-34561dcb88ba', true, '2026-02-27 06:04:17.651449+00', '2026-02-27 07:02:54.736627+00', 'k5klj47wmw4t', '783d014c-79b9-4f97-a2e3-ac1d789efafe'),
	('00000000-0000-0000-0000-000000000000', 598, 'g5bf6zaht2vp', 'cc984efb-3708-4e6a-855c-f0c6b5b2fe6b', true, '2026-02-27 06:50:43.873057+00', '2026-02-27 07:48:57.653831+00', NULL, '247226be-a0f3-4afd-9ff5-7e9fbf2ba882'),
	('00000000-0000-0000-0000-000000000000', 603, 'crbmu7dvktua', 'c0442f1f-0c4f-4936-84f4-34561dcb88ba', true, '2026-02-27 08:00:56.532942+00', '2026-02-27 09:34:24.37693+00', 'jl47ku7onyvd', '783d014c-79b9-4f97-a2e3-ac1d789efafe'),
	('00000000-0000-0000-0000-000000000000', 601, 'wy3owjdsehv2', 'c5abfa56-f594-4353-8370-32ff347ae623', true, '2026-02-27 07:25:26.360547+00', '2026-02-27 09:41:02.746199+00', 'seb2zh3ekb2k', '5cec000d-c44d-43c0-b59f-438bd2a41cfa'),
	('00000000-0000-0000-0000-000000000000', 591, '643silispto6', 'c5abfa56-f594-4353-8370-32ff347ae623', true, '2026-02-26 10:55:33.142008+00', '2026-02-27 09:53:35.440178+00', 'ukhhb7bjjfzn', '2da86da8-51f3-4d4a-9be3-bd74dfab263b'),
	('00000000-0000-0000-0000-000000000000', 607, 'lwvb7o5yoyjc', 'c5abfa56-f594-4353-8370-32ff347ae623', true, '2026-02-27 09:41:02.751784+00', '2026-02-27 10:39:25.111806+00', 'wy3owjdsehv2', '5cec000d-c44d-43c0-b59f-438bd2a41cfa'),
	('00000000-0000-0000-0000-000000000000', 609, 'v2ovkangn2sv', 'cc984efb-3708-4e6a-855c-f0c6b5b2fe6b', true, '2026-02-27 10:16:01.512426+00', '2026-02-27 11:14:03.409097+00', 'sb36yv2wejcj', '247226be-a0f3-4afd-9ff5-7e9fbf2ba882'),
	('00000000-0000-0000-0000-000000000000', 611, 'vjw6lnep446d', 'c0442f1f-0c4f-4936-84f4-34561dcb88ba', true, '2026-02-27 10:32:29.163253+00', '2026-02-27 11:30:30.371537+00', 'uastkohvegdo', '783d014c-79b9-4f97-a2e3-ac1d789efafe'),
	('00000000-0000-0000-0000-000000000000', 613, 'dce6w7aaqpr2', 'c5abfa56-f594-4353-8370-32ff347ae623', true, '2026-02-27 11:13:22.994179+00', '2026-02-27 12:12:00.932865+00', '3btwewxsziia', '2da86da8-51f3-4d4a-9be3-bd74dfab263b'),
	('00000000-0000-0000-0000-000000000000', 614, 'dphaf6nuwwue', 'cc984efb-3708-4e6a-855c-f0c6b5b2fe6b', false, '2026-02-27 11:14:03.410926+00', '2026-02-27 11:14:03.410926+00', 'v2ovkangn2sv', '247226be-a0f3-4afd-9ff5-7e9fbf2ba882'),
	('00000000-0000-0000-0000-000000000000', 623, 'cyki2aodxgla', 'c0442f1f-0c4f-4936-84f4-34561dcb88ba', true, '2026-02-27 12:28:41.744538+00', '2026-02-28 05:24:48.538172+00', 'og3hqdnattyn', '783d014c-79b9-4f97-a2e3-ac1d789efafe'),
	('00000000-0000-0000-0000-000000000000', 618, 'fc3xiyo7sacu', 'c0442f1f-0c4f-4936-84f4-34561dcb88ba', false, '2026-02-27 11:40:20.055783+00', '2026-02-27 11:40:20.055783+00', '45bkxjzwysmv', 'c4337b97-6589-4e1b-8a33-92dc18628bd5'),
	('00000000-0000-0000-0000-000000000000', 617, 'bhlravmd3mds', 'c5abfa56-f594-4353-8370-32ff347ae623', true, '2026-02-27 11:37:30.123424+00', '2026-02-28 05:26:24.322025+00', 'yxv7cu3lhynl', '5cec000d-c44d-43c0-b59f-438bd2a41cfa'),
	('00000000-0000-0000-0000-000000000000', 621, 'd7uq4wnsv6nt', 'c5abfa56-f594-4353-8370-32ff347ae623', true, '2026-02-27 12:12:00.933825+00', '2026-02-28 05:45:03.305876+00', 'dce6w7aaqpr2', '2da86da8-51f3-4d4a-9be3-bd74dfab263b'),
	('00000000-0000-0000-0000-000000000000', 629, 'symjk7pj6cbi', 'c5abfa56-f594-4353-8370-32ff347ae623', true, '2026-02-28 05:26:24.322733+00', '2026-02-28 06:24:40.393419+00', 'bhlravmd3mds', '5cec000d-c44d-43c0-b59f-438bd2a41cfa'),
	('00000000-0000-0000-0000-000000000000', 616, 'og3hqdnattyn', 'c0442f1f-0c4f-4936-84f4-34561dcb88ba', true, '2026-02-27 11:30:30.375722+00', '2026-02-27 12:28:41.74312+00', 'vjw6lnep446d', '783d014c-79b9-4f97-a2e3-ac1d789efafe'),
	('00000000-0000-0000-0000-000000000000', 635, 'wlo47kuktqv2', '507ffe10-d495-44de-95d4-6a85d426e955', false, '2026-02-28 06:34:40.658336+00', '2026-02-28 06:34:40.658336+00', NULL, 'a8db0a5a-d33f-4940-9b88-7c5360beeb38'),
	('00000000-0000-0000-0000-000000000000', 632, 'r74n7cfoy6uu', '507ffe10-d495-44de-95d4-6a85d426e955', true, '2026-02-28 06:19:00.711546+00', '2026-02-28 07:17:08.406406+00', 'cnu5afrmqykj', '2fbeab8e-28af-4963-934f-8138dd206187'),
	('00000000-0000-0000-0000-000000000000', 638, '2zsz5rqzodg6', '507ffe10-d495-44de-95d4-6a85d426e955', true, '2026-02-28 06:54:44.449553+00', '2026-02-28 09:17:11.195734+00', NULL, '5677a667-9317-4a6f-92d8-ecbe697c54d0'),
	('00000000-0000-0000-0000-000000000000', 647, 'spydtkrtzhng', 'c5abfa56-f594-4353-8370-32ff347ae623', false, '2026-02-28 10:19:01.727574+00', '2026-02-28 10:19:01.727574+00', 'y4jqbqt5lnpc', '2da86da8-51f3-4d4a-9be3-bd74dfab263b'),
	('00000000-0000-0000-0000-000000000000', 644, 'jg45n5rfu6dx', '507ffe10-d495-44de-95d4-6a85d426e955', true, '2026-02-28 09:23:39.066588+00', '2026-02-28 10:25:37.236591+00', 'kafb5kvuopvh', '2fbeab8e-28af-4963-934f-8138dd206187'),
	('00000000-0000-0000-0000-000000000000', 641, 'cy7yoyjsmist', 'c5abfa56-f594-4353-8370-32ff347ae623', true, '2026-02-28 07:39:17.633187+00', '2026-02-28 10:31:13.945505+00', 'hyefntemqwdv', '5cec000d-c44d-43c0-b59f-438bd2a41cfa'),
	('00000000-0000-0000-0000-000000000000', 650, 'twfewvbbf2yc', 'c0442f1f-0c4f-4936-84f4-34561dcb88ba', false, '2026-02-28 10:43:25.110568+00', '2026-02-28 10:43:25.110568+00', 'wwihd4luvtsm', '783d014c-79b9-4f97-a2e3-ac1d789efafe');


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
-- Data for Name: activities; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO "public"."activities" ("id", "type", "description", "amount", "status", "created_at") VALUES
	(1, NULL, NULL, NULL, NULL, '2026-02-26 07:53:18.686368+00');


--
-- Data for Name: price_lists; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO "public"."price_lists" ("id", "name", "effective_from", "effective_to", "is_active", "created_at") VALUES
	('85dd350e-2cc9-49cf-9e5b-e8ee124c6fa0', 'Confectionery Price List – 8% Margin', '2025-12-30', NULL, true, '2025-12-30 11:06:05.674811+00'),
	('e7782d34-d5a7-472d-8f94-e5d0ad54e8da', 'Banat Toothbrushes', '2026-01-07', NULL, true, '2026-01-07 09:10:39.01164+00'),
	('b4fe5f92-95a5-4d81-8212-b3c9334329ce', 'Batteries Price List', '2026-01-07', NULL, true, '2026-01-07 12:39:49.988137+00'),
	('b48fedca-8be3-471a-b65b-2e4b4d8d6e84', 'Hair Dye Price List', '2026-01-08', NULL, true, '2026-01-08 09:11:20.036221+00'),
	('949695db-7393-4867-87a9-cf8fde6e647e', 'Universal Price List - 8%', '2026-01-09', NULL, true, '2026-01-09 09:17:17.150573+00'),
	('f316b6b2-edc6-4a03-add6-0ee035409c65', 'VINSA Price List – 8% Margin', '2026-02-02', NULL, true, '2026-02-02 05:32:35.07366+00');


--
-- Data for Name: customers; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO "public"."customers" ("id", "name", "phone", "address", "status", "created_at", "updated_at", "customer_level", "default_price_list_id", "gstin", "email", "auth_user_id", "parent_id") VALUES
	('a5cad9c1-0ded-4115-aac2-7c179bee64a2', 'Chintu Goud', '6547891236', 'road no 6 american town ship mallapur rci road', 'active', '2026-02-21 07:59:40.463683+00', '2026-02-21 07:59:40.463683+00', 'cf', NULL, NULL, 'chintu1234@gmail.com', 'c0442f1f-0c4f-4936-84f4-34561dcb88ba', NULL),
	('3a904019-83a8-43ca-8852-ec1a097afa31', 'bharath', '09133632095', 'H NO:368/3
ratnanagar', 'active', '2026-02-19 11:22:51.718259+00', '2026-02-19 11:22:51.718259+00', 'ss', NULL, NULL, 'bharath@parwahfin', 'c5abfa56-f594-4353-8370-32ff347ae623', 'a5cad9c1-0ded-4115-aac2-7c179bee64a2'),
	('2958ed2c-cd58-4ac0-a03f-74e0bf2d0bfe', 'Akhil Reddy', '8466014869', 'surya hills', 'active', '2026-02-27 06:50:15.78198+00', '2026-02-27 06:50:15.78198+00', 'dbr', NULL, '36EYHPA6773H1Z5', 'akhilreddy@parwahfin', 'cc984efb-3708-4e6a-855c-f0c6b5b2fe6b', NULL);


--
-- Data for Name: states; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO "public"."states" ("id", "name", "code", "is_active", "created_at") VALUES
	('8586729b-b5a5-4d12-9e03-a9e6c46ba39a', 'Telangana', NULL, true, '2026-02-12 06:39:44.989785+00'),
	('24456e3c-f6f1-4ed7-96e7-f002bd97046a', 'Andhra Pradesh', NULL, true, '2026-02-12 06:57:34.963112+00'),
	('07a15c5d-c3c1-4581-920d-319971332ae3', 'Bihar', NULL, true, '2026-02-12 07:39:28.611669+00'),
	('d352a805-5f0b-4881-8678-c824803d7e55', 'Lakshadweep', NULL, true, '2026-02-21 07:59:40.374188+00');


--
-- Data for Name: cfs; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO "public"."cfs" ("id", "state_id", "name", "code", "contact_name", "phone", "email", "address", "status", "created_at", "customer_id") VALUES
	('8ffe2c5c-da5a-4a29-8cb5-4ed0d6c000dd', '24456e3c-f6f1-4ed7-96e7-f002bd97046a', 'Auto-CF (Andhra Pradesh)', NULL, NULL, NULL, NULL, NULL, 'active', '2026-02-12 07:38:01.239786+00', NULL),
	('9e004a9e-a054-4c53-87a0-5e4b20a731ba', '07a15c5d-c3c1-4581-920d-319971332ae3', 'Auto-CF (Bihar)', NULL, NULL, NULL, NULL, NULL, 'active', '2026-02-12 07:39:28.98809+00', NULL),
	('9d350e55-b54a-4c69-bea3-c40b08595cc8', 'd352a805-5f0b-4881-8678-c824803d7e55', 'Chintu Goud', NULL, NULL, '6547891236', 'chintu1234@gmail.com', 'road no 6 american town ship mallapur rci road', 'active', '2026-02-21 07:59:41.111253+00', 'a5cad9c1-0ded-4115-aac2-7c179bee64a2');


--
-- Data for Name: product_categories; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO "public"."product_categories" ("id", "name", "is_active", "created_at", "gst_percent") VALUES
	('862b9d71-3b0a-4512-95a6-003848c41284', 'Batteries', true, '2025-12-26 10:32:15.59645+00', 18.00),
	('c069c616-2526-4e55-ad24-2faa92f8b494', 'Hair Dye', true, '2025-12-26 09:49:04.905833+00', 18.00),
	('759deba0-1b12-40df-9290-8a58d1b930a8', 'Footwear', true, '2026-02-16 11:00:16.178806+00', 10.00),
	('c5870c4e-a39d-4f45-b4b4-10c7afca337a', 'Confectionery', true, '2025-12-26 09:49:04.905833+00', 5.00),
	('5124a51f-2c80-4d47-a5d9-329bd437a06e', 'Vinsa-Toothbrush', true, '2025-12-26 10:32:15.59645+00', 5.00),
	('77746d4d-d099-4ce3-9d35-567d8a7de34c', 'Banat-Toothbrushes', true, '2025-12-26 10:32:15.59645+00', 5.00);


--
-- Data for Name: product_subcategories; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO "public"."product_subcategories" ("id", "category_id", "name", "created_at", "updated_at") VALUES
	('e7f91f6c-c8f1-4f61-906e-a213342d3ed5', 'c5870c4e-a39d-4f45-b4b4-10c7afca337a', 'Candies', '2026-02-20 10:18:39.799445+00', '2026-02-20 10:18:39.799445+00'),
	('d047d277-5be8-40ab-ad5b-e099b165b8f7', 'c5870c4e-a39d-4f45-b4b4-10c7afca337a', 'Enrich', '2026-02-20 10:18:40.091126+00', '2026-02-20 10:18:40.091126+00'),
	('43fbb274-b9ff-47ca-8cd9-aaf194d28cc3', 'c5870c4e-a39d-4f45-b4b4-10c7afca337a', 'Lollipop', '2026-02-20 10:18:40.293766+00', '2026-02-20 10:18:40.293766+00'),
	('8eae8705-5f88-46ee-8670-cb0c0c2d21c7', 'c5870c4e-a39d-4f45-b4b4-10c7afca337a', 'Eclairs', '2026-02-20 10:18:40.486083+00', '2026-02-20 10:18:40.486083+00'),
	('0980b15b-fbf2-46bd-a49d-0e8391b2adeb', 'c5870c4e-a39d-4f45-b4b4-10c7afca337a', 'Jelly', '2026-02-20 10:18:40.600306+00', '2026-02-20 10:18:40.600306+00'),
	('6dfe3b3f-6fe1-40a6-b34a-c22f092e584d', '759deba0-1b12-40df-9290-8a58d1b930a8', 'Shoes', '2026-02-20 10:21:58.776466+00', '2026-02-20 10:21:58.776466+00'),
	('98cdb393-b787-4fca-9e93-b825762af0a6', '759deba0-1b12-40df-9290-8a58d1b930a8', 'Slippers', '2026-02-20 10:21:58.776466+00', '2026-02-20 10:21:58.776466+00'),
	('fd9db0f6-ce3e-4b04-af21-61dd193eebe8', '759deba0-1b12-40df-9290-8a58d1b930a8', 'crocs', '2026-02-20 10:21:58.776466+00', '2026-02-20 10:21:58.776466+00'),
	('d65b74ed-e9fa-4be0-88c9-d40dc384ce04', '759deba0-1b12-40df-9290-8a58d1b930a8', 'Formal_shoes', '2026-02-20 10:21:58.776466+00', '2026-02-20 10:21:58.776466+00');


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

INSERT INTO "public"."products" ("id", "category_id", "sku", "product_name", "mrp", "gst_percent", "base_uom_id", "is_active", "created_at", "updated_at", "hsn_sac", "subcategory_id") VALUES
	('ebe67a37-4163-4230-8693-30522adc8f7d', 'c069c616-2526-4e55-ad24-2faa92f8b494', 'HAIR_DYE_25ML', 'Hair Dye (25ml)', 30, 18, '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', true, '2025-12-26 11:21:06.78237+00', '2026-02-03 06:39:19.576602+00', '33059040', NULL),
	('12489aca-1a63-4703-8131-2ef8c8a8f19a', '77746d4d-d099-4ce3-9d35-567d8a7de34c', 'BANAT_515986', 'BANAT 515986 (SWEEPY JR)', 120, 5, '7e831a14-955b-47dc-9055-3f263b57e41d', true, '2025-12-26 11:21:06.78237+00', '2026-02-06 10:41:48.468175+00', '96032100', NULL),
	('bbedb0ba-b664-45d1-a810-bdb8f21986ec', '759deba0-1b12-40df-9290-8a58d1b930a8', 'SHOES_1', 'formal shoes', 500, 0, '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', true, '2026-02-17 10:45:35.261635+00', '2026-02-17 10:45:35.261635+00', NULL, NULL),
	('f07768b9-194d-485c-92ee-d41e4437488f', 'c5870c4e-a39d-4f45-b4b4-10c7afca337a', 'CONF-JELLY-JAR-300', 'Jelly Jar 300/-', 300, 5, '41fd7812-9729-4a40-803b-61d53593d5c6', true, '2025-12-27 10:16:01.517731+00', '2026-02-20 10:18:40.716162+00', '17049010', '0980b15b-fbf2-46bd-a49d-0e8391b2adeb'),
	('9d988a1b-165e-4752-9ee4-9b8165ec9c6d', 'c5870c4e-a39d-4f45-b4b4-10c7afca337a', 'CONF-LOLLIPOP-MRP-2', 'Lollipop (MRP 2/-)', 2, 5, '41fd7812-9729-4a40-803b-61d53593d5c6', true, '2025-12-27 10:16:01.517731+00', '2026-02-20 10:18:40.77997+00', '17049090', '43fbb274-b9ff-47ca-8cd9-aaf194d28cc3'),
	('a58edab7-b51c-41ee-8b89-ab15b9d92d7b', 'c5870c4e-a39d-4f45-b4b4-10c7afca337a', 'CONF-LOLLIPOP-5', 'Lollipop ₹5', NULL, 5, '41fd7812-9729-4a40-803b-61d53593d5c6', true, '2025-12-29 07:55:15.401883+00', '2026-02-20 10:18:40.837976+00', '17049090', '43fbb274-b9ff-47ca-8cd9-aaf194d28cc3'),
	('4b8b9dcc-066d-4e3e-8f7d-3d01d008c500', 'c5870c4e-a39d-4f45-b4b4-10c7afca337a', 'CONF-CHOCO-ECLAIRS', 'Choco Eclairs', NULL, 5, '41fd7812-9729-4a40-803b-61d53593d5c6', true, '2025-12-27 10:16:01.517731+00', '2026-02-20 10:18:40.897533+00', '18069020', '8eae8705-5f88-46ee-8670-cb0c0c2d21c7'),
	('f8ff0e9b-a5f2-4b87-8a58-0ed87838018b', 'c5870c4e-a39d-4f45-b4b4-10c7afca337a', 'CONF-MILK-ECLAIRS', 'Milk Eclairs', NULL, 5, '41fd7812-9729-4a40-803b-61d53593d5c6', true, '2025-12-29 07:55:15.401883+00', '2026-02-20 10:18:40.959516+00', '18069020', '8eae8705-5f88-46ee-8670-cb0c0c2d21c7'),
	('54d5a20b-fe0b-4560-93cd-47b72affb71e', 'c5870c4e-a39d-4f45-b4b4-10c7afca337a', 'CONF-COCO-BITE', 'Coco Bite', NULL, 5, '41fd7812-9729-4a40-803b-61d53593d5c6', true, '2025-12-29 07:55:15.401883+00', '2026-02-20 10:18:41.018909+00', '18069020', 'e7f91f6c-c8f1-4f61-906e-a213342d3ed5'),
	('17daa5c0-9f5a-4a67-9e71-3c21f0e8f18a', 'c5870c4e-a39d-4f45-b4b4-10c7afca337a', 'CONF-COFFEE-TIME', 'Coffee Time', NULL, 5, '41fd7812-9729-4a40-803b-61d53593d5c6', true, '2025-12-29 07:55:15.401883+00', '2026-02-20 10:18:41.073439+00', '17049030', 'e7f91f6c-c8f1-4f61-906e-a213342d3ed5'),
	('8b6e4f30-55dd-45e1-bb23-d219be42cb3b', 'c5870c4e-a39d-4f45-b4b4-10c7afca337a', 'CONF-COCONUT-CANDY', 'Coconut Candy', NULL, 5, '41fd7812-9729-4a40-803b-61d53593d5c6', true, '2025-12-29 07:55:15.401883+00', '2026-02-20 10:18:41.117545+00', '17049020', 'e7f91f6c-c8f1-4f61-906e-a213342d3ed5'),
	('12944b53-a0ec-4b23-8f85-26987652bec7', 'c5870c4e-a39d-4f45-b4b4-10c7afca337a', 'CONF-COFFEE-CANDY', 'Coffee Candy', NULL, 5, '41fd7812-9729-4a40-803b-61d53593d5c6', true, '2025-12-29 07:55:15.401883+00', '2026-02-20 10:18:41.166031+00', '17049020', 'e7f91f6c-c8f1-4f61-906e-a213342d3ed5'),
	('1132a748-8e6a-4cbe-bd2e-b631b08c5299', 'c5870c4e-a39d-4f45-b4b4-10c7afca337a', 'CONF-IMLI-GOLI', 'Imli Goli', NULL, 5, '41fd7812-9729-4a40-803b-61d53593d5c6', true, '2025-12-29 07:55:15.401883+00', '2026-02-20 10:18:41.230621+00', '17049020', 'e7f91f6c-c8f1-4f61-906e-a213342d3ed5'),
	('6dfd3869-3f42-420d-a8b5-14db9d79ebbc', 'c5870c4e-a39d-4f45-b4b4-10c7afca337a', 'CONF-MANGO-CANDY', 'Mango Candy', NULL, 5, '41fd7812-9729-4a40-803b-61d53593d5c6', true, '2025-12-29 07:55:15.401883+00', '2026-02-20 10:18:41.275466+00', '17049020', 'e7f91f6c-c8f1-4f61-906e-a213342d3ed5'),
	('4ebef7d7-1ada-4fc0-b91f-57c998e6b986', 'c5870c4e-a39d-4f45-b4b4-10c7afca337a', 'CONF-HEARTIES', 'Hearties', NULL, 5, '41fd7812-9729-4a40-803b-61d53593d5c6', true, '2025-12-29 07:55:15.401883+00', '2026-02-20 10:18:41.331745+00', '17049020', 'e7f91f6c-c8f1-4f61-906e-a213342d3ed5'),
	('1e5409d1-7b90-402f-a378-5defb5e69f0f', 'c5870c4e-a39d-4f45-b4b4-10c7afca337a', 'CONF-JUICY-STRAWBERRY', 'Juicy Strawberry', NULL, 5, '41fd7812-9729-4a40-803b-61d53593d5c6', true, '2025-12-29 07:55:15.401883+00', '2026-02-20 10:18:41.390025+00', '17049020', 'e7f91f6c-c8f1-4f61-906e-a213342d3ed5'),
	('c31aa63f-1318-41ea-b3b7-b6322328fceb', '862b9d71-3b0a-4512-95a6-003848c41284', 'MAGIC_CELL_AA', 'Magic Cell AA Battery', 12, 18, '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', true, '2025-12-26 11:21:06.78237+00', '2026-02-24 07:55:08.73411+00', '85061000', NULL),
	('24901b00-cab2-4219-b8c3-befdfaeeaa59', '862b9d71-3b0a-4512-95a6-003848c41284', 'EVERY_DAY_10', 'Every_day', 10, 0, '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', true, '2026-02-28 07:43:34.096316+00', '2026-02-28 07:43:34.096316+00', NULL, NULL),
	('a05fc306-e699-42c8-835e-244fa203e018', '77746d4d-d099-4ce3-9d35-567d8a7de34c', 'BANAT_512152', 'BANAT 512152 (BANAT RELAXION)', 150, 5, '7e831a14-955b-47dc-9055-3f263b57e41d', true, '2026-01-07 07:31:51.96446+00', '2026-02-06 10:41:48.468175+00', '96032100', NULL),
	('f14c8f39-9715-4327-82f9-81144f381873', '77746d4d-d099-4ce3-9d35-567d8a7de34c', 'BANAT_516198', 'BANAT 516198 (BAMBOO SALT)', 150, 5, '7e831a14-955b-47dc-9055-3f263b57e41d', true, '2026-01-07 07:31:51.96446+00', '2026-02-06 10:41:48.468175+00', '96032100', NULL),
	('eda28db7-3427-4b7f-a6ea-6504213671bd', '77746d4d-d099-4ce3-9d35-567d8a7de34c', 'BANAT_514332', 'BANAT 514332 (CHARCOAL)', 150, 5, '7e831a14-955b-47dc-9055-3f263b57e41d', true, '2026-01-07 07:31:51.96446+00', '2026-02-06 10:41:48.468175+00', '96032100', NULL),
	('02c5d509-4f84-4d50-921c-11e6422c76b1', '77746d4d-d099-4ce3-9d35-567d8a7de34c', 'BANAT_515696', 'BANAT 515696 (MISWAK)', 150, 5, '7e831a14-955b-47dc-9055-3f263b57e41d', true, '2026-01-07 07:31:51.96446+00', '2026-02-06 10:41:48.468175+00', '96032100', NULL),
	('cb302bdf-64c7-4716-8398-b7bcba532535', '77746d4d-d099-4ce3-9d35-567d8a7de34c', 'BANAT_516266', 'BANAT 516266 (SENSIPLUS PURE SOFT)', 150, 5, '7e831a14-955b-47dc-9055-3f263b57e41d', true, '2026-01-07 07:31:51.96446+00', '2026-02-06 10:41:48.468175+00', '96032100', NULL),
	('3b5e83e3-ada0-4019-a041-af6cb12b9dcd', '77746d4d-d099-4ce3-9d35-567d8a7de34c', 'BANAT_513190', 'BANAT 513190 (UFO KIDS)', 150, 5, '7e831a14-955b-47dc-9055-3f263b57e41d', true, '2026-01-07 07:31:51.96446+00', '2026-02-06 10:41:48.468175+00', '96032100', NULL),
	('cae19350-6971-44bc-b718-8a890155160c', '77746d4d-d099-4ce3-9d35-567d8a7de34c', 'BANAT_511117', 'BANAT 511117 (DINO KIDS)', 150, 5, '7e831a14-955b-47dc-9055-3f263b57e41d', true, '2026-01-07 07:31:51.96446+00', '2026-02-06 10:41:48.468175+00', '96032100', NULL),
	('2a924222-16ab-477c-b504-53b1df64af86', '77746d4d-d099-4ce3-9d35-567d8a7de34c', 'BANAT_511412', 'BANAT 511412 (TRIACTION TOOFRESH)', 160, 5, '7e831a14-955b-47dc-9055-3f263b57e41d', true, '2026-01-07 07:31:51.96446+00', '2026-02-06 10:41:48.468175+00', '96032100', NULL),
	('d4552a21-983a-48b4-acb4-6322e652b721', 'c5870c4e-a39d-4f45-b4b4-10c7afca337a', 'CONF-ENRICH-KUNAFA-JAR', 'Enrich Kunafa Jar', NULL, 5, '41fd7812-9729-4a40-803b-61d53593d5c6', true, '2025-12-29 07:55:15.401883+00', '2026-02-20 10:18:41.932557+00', '17049020', 'd047d277-5be8-40ab-ad5b-e099b165b8f7'),
	('4603d122-804b-4eae-916b-2846ea09ecb1', 'c5870c4e-a39d-4f45-b4b4-10c7afca337a', 'CONF-ENRICH-ORANGE-JAR', 'Enrich Orange Jar', NULL, 5, '41fd7812-9729-4a40-803b-61d53593d5c6', true, '2025-12-29 07:55:15.401883+00', '2026-02-20 10:18:41.98271+00', '17049020', 'd047d277-5be8-40ab-ad5b-e099b165b8f7'),
	('3f47e9f2-4c92-4ae9-a365-e4b2cba6b291', 'c5870c4e-a39d-4f45-b4b4-10c7afca337a', 'CONF-ENRICH-VANILLA-POUCH', 'Enrich Vanilla Pouch', NULL, 5, '41fd7812-9729-4a40-803b-61d53593d5c6', true, '2025-12-29 07:55:15.401883+00', '2026-02-20 10:18:42.036316+00', '17049020', 'd047d277-5be8-40ab-ad5b-e099b165b8f7'),
	('a6327399-dd9c-485a-b9b7-651644bb1d60', 'c5870c4e-a39d-4f45-b4b4-10c7afca337a', 'CONF-ENRICH-STRAWBERRY-POUCH', 'Enrich Strawberry Pouch', NULL, 5, '41fd7812-9729-4a40-803b-61d53593d5c6', true, '2025-12-29 07:55:15.401883+00', '2026-02-20 10:18:42.086315+00', '17049020', 'd047d277-5be8-40ab-ad5b-e099b165b8f7'),
	('25c82ebd-9edd-471b-8769-308663143aae', '77746d4d-d099-4ce3-9d35-567d8a7de34c', 'BANAT_511185', 'BANAT 511185 (TRIACTION TOOBRIGHT)', 160, 5, '7e831a14-955b-47dc-9055-3f263b57e41d', true, '2026-01-07 07:31:51.96446+00', '2026-02-06 10:41:48.468175+00', '96032100', NULL),
	('1a033fcf-d0a8-48c4-997d-f163de07ce8c', '77746d4d-d099-4ce3-9d35-567d8a7de34c', 'BANAT_522343', 'BANAT 522343 (TRIACTION WHITENESS)', 180, 5, '7e831a14-955b-47dc-9055-3f263b57e41d', true, '2026-01-07 07:31:51.96446+00', '2026-02-06 10:41:48.468175+00', '96032100', NULL),
	('fb91a849-c7b1-4d47-9c51-b51e7b6f982f', '77746d4d-d099-4ce3-9d35-567d8a7de34c', 'BANAT_525689', 'BANAT 525689 (JR. HOUR GLASS)', 200, 5, '7e831a14-955b-47dc-9055-3f263b57e41d', true, '2026-01-07 07:31:51.96446+00', '2026-02-06 10:41:48.468175+00', '96032100', NULL),
	('9f2a7e5c-51ee-4c64-88eb-de1f6efd2a9b', '759deba0-1b12-40df-9290-8a58d1b930a8', 'BLACK_CROCS', 'crocs black', 1000, 0, '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', true, '2026-02-20 10:27:20.605281+00', '2026-02-20 10:27:20.605281+00', NULL, 'fd9db0f6-ce3e-4b04-af21-61dd193eebe8'),
	('a22ded09-947e-42d9-a2aa-dd1b5dba399b', 'c5870c4e-a39d-4f45-b4b4-10c7afca337a', 'CONF-JELLY-100', 'Jelly ₹100', NULL, 5, '41fd7812-9729-4a40-803b-61d53593d5c6', true, '2025-12-29 07:55:15.401883+00', '2026-02-20 10:18:41.441952+00', '17049010', '0980b15b-fbf2-46bd-a49d-0e8391b2adeb'),
	('a64da10d-c7f2-4c56-8d5c-c7ac93874af3', 'c5870c4e-a39d-4f45-b4b4-10c7afca337a', 'CONF-LOLLIPOP-PILLOW-POUCH', 'Lollipop Pillow Pouch', NULL, 5, '41fd7812-9729-4a40-803b-61d53593d5c6', true, '2025-12-29 07:55:15.401883+00', '2026-02-20 10:18:41.4962+00', '17049090', '43fbb274-b9ff-47ca-8cd9-aaf194d28cc3'),
	('87cbfcfa-e4ad-4835-bc6d-26e4b3ac0d50', 'c5870c4e-a39d-4f45-b4b4-10c7afca337a', 'CONF-FRUIT-LOLLIPOP', 'Fruit Lollipop', NULL, 5, '41fd7812-9729-4a40-803b-61d53593d5c6', true, '2025-12-29 07:55:15.401883+00', '2026-02-20 10:18:41.552169+00', '17049090', '43fbb274-b9ff-47ca-8cd9-aaf194d28cc3'),
	('6704d963-ee43-4223-be0d-319dfdd3e7f1', 'c5870c4e-a39d-4f45-b4b4-10c7afca337a', 'CONF-JELLY-LOLLIPOP', 'Jelly Lollipop', NULL, 5, '41fd7812-9729-4a40-803b-61d53593d5c6', true, '2025-12-29 07:55:15.401883+00', '2026-02-20 10:18:41.619361+00', '17049090', '0980b15b-fbf2-46bd-a49d-0e8391b2adeb'),
	('136cbae5-835c-4207-8dbb-f1d90eca3ce2', 'c5870c4e-a39d-4f45-b4b4-10c7afca337a', 'CONF-RAINBOW-LOLLIPOP-10', 'Rainbow Lollipop ₹10', NULL, 5, '41fd7812-9729-4a40-803b-61d53593d5c6', true, '2025-12-29 07:55:15.401883+00', '2026-02-20 10:18:41.669981+00', '17049090', '43fbb274-b9ff-47ca-8cd9-aaf194d28cc3'),
	('7097e26c-64ba-44fb-a702-237d1d6bca0e', 'c5870c4e-a39d-4f45-b4b4-10c7afca337a', 'CONF-MINT-BALL-CANDY', 'Mint Ball Candy', NULL, 5, '41fd7812-9729-4a40-803b-61d53593d5c6', true, '2025-12-29 07:55:15.401883+00', '2026-02-20 10:18:41.725804+00', '17049030', 'e7f91f6c-c8f1-4f61-906e-a213342d3ed5'),
	('0bc8e766-f61a-44c2-85b3-18c335ba1c3d', 'c5870c4e-a39d-4f45-b4b4-10c7afca337a', 'CONF-MIX-FRUIT-BALL-CANDY', 'Mix Fruit Ball Candy', NULL, 5, '41fd7812-9729-4a40-803b-61d53593d5c6', true, '2025-12-29 07:55:15.401883+00', '2026-02-20 10:18:41.769365+00', '17049030', 'e7f91f6c-c8f1-4f61-906e-a213342d3ed5'),
	('7b1ef263-5d23-49cd-bee2-b1bcbd749520', 'c5870c4e-a39d-4f45-b4b4-10c7afca337a', 'CONF-ENRICH-VANILLA-JAR', 'Enrich Vanilla Jar', NULL, 5, '41fd7812-9729-4a40-803b-61d53593d5c6', true, '2025-12-29 07:55:15.401883+00', '2026-02-20 10:18:41.813452+00', '17049020', 'd047d277-5be8-40ab-ad5b-e099b165b8f7'),
	('174bf9e7-b99f-4c69-b3d0-b57dbe9817de', 'c5870c4e-a39d-4f45-b4b4-10c7afca337a', 'CONF-ENRICH-STRAWBERRY-JAR', 'Enrich Strawberry Jar', NULL, 5, '41fd7812-9729-4a40-803b-61d53593d5c6', true, '2025-12-29 07:55:15.401883+00', '2026-02-20 10:18:41.86529+00', '17049020', 'd047d277-5be8-40ab-ad5b-e099b165b8f7'),
	('a5547993-93ed-4e3e-93bd-d741ed98d8f3', '5124a51f-2c80-4d47-a5d9-329bd437a06e', 'VINSA_401', 'VINSA 401 (1+1) - Carton (48x12=576 sets)', NULL, 5, '513b5067-8da9-45ef-85fa-b9aa5653ae0f', true, '2026-01-14 10:19:45.510204+00', '2026-02-03 06:18:29.307907+00', '17049090', NULL),
	('ee9051eb-6fa5-41b4-bf8e-21adbba14a23', '5124a51f-2c80-4d47-a5d9-329bd437a06e', 'VINSA_104', 'VINSA 104 (1+1) - Carton (48x12=576 sets)', NULL, 5, '513b5067-8da9-45ef-85fa-b9aa5653ae0f', true, '2026-01-14 10:19:45.510204+00', '2026-02-03 06:18:29.307907+00', '17049090', NULL),
	('d15e29d5-5f71-4303-9ca7-f897bce25004', '77746d4d-d099-4ce3-9d35-567d8a7de34c', 'BANAT_516181', 'BANAT 516181 (PRO 12540 ULTRASOFT)', 200, 5, '7e831a14-955b-47dc-9055-3f263b57e41d', true, '2026-01-07 07:31:51.96446+00', '2026-02-06 10:41:48.468175+00', '96032100', NULL),
	('8af0c1c9-14e6-4151-a6b5-33a7596d447c', '77746d4d-d099-4ce3-9d35-567d8a7de34c', 'BANAT_515825', 'BANAT 515825 (ULTRA WHITE BOXED)', 250, 5, '7e831a14-955b-47dc-9055-3f263b57e41d', true, '2026-01-07 07:31:51.96446+00', '2026-02-06 10:41:48.468175+00', '96032100', NULL),
	('e4bce538-dd19-4a8c-aff0-922f891c7fea', '5124a51f-2c80-4d47-a5d9-329bd437a06e', 'VINSA_105', 'VINSA 105 (3+2) - Carton (24x12=288 sets)', NULL, 5, '513b5067-8da9-45ef-85fa-b9aa5653ae0f', true, '2026-01-14 10:19:45.510204+00', '2026-02-07 08:06:03.006613+00', '17049090', NULL),
	('9b368e22-17b9-4901-a5bb-e8d24c1cd417', '5124a51f-2c80-4d47-a5d9-329bd437a06e', 'PAC01', 'VINSA PAC01 (25/-) - Carton (60 sheets x 12 packs)', NULL, 5, '513b5067-8da9-45ef-85fa-b9aa5653ae0f', true, '2026-01-19 06:09:25.066838+00', '2026-02-03 06:18:29.307907+00', '17049090', NULL),
	('0cfa526f-326f-40f3-83d8-b455748fb653', '5124a51f-2c80-4d47-a5d9-329bd437a06e', 'PAE01', 'VINSA PAE01 (25/-) - Carton (60 sheets x 12 packs)', NULL, 5, '513b5067-8da9-45ef-85fa-b9aa5653ae0f', true, '2026-01-19 06:09:25.066838+00', '2026-02-03 06:18:29.307907+00', '17049090', NULL),
	('b4ee1464-a318-4b60-bb8b-006ed705f0c1', '5124a51f-2c80-4d47-a5d9-329bd437a06e', 'PAE04', 'VINSA PAE04 (25/-) - Carton (60 sheets x 12 packs)', NULL, 5, '513b5067-8da9-45ef-85fa-b9aa5653ae0f', true, '2026-01-19 06:09:25.066838+00', '2026-02-03 06:18:29.307907+00', '17049090', NULL),
	('98720167-bb8b-4907-b855-2f8cfb1187bc', '77746d4d-d099-4ce3-9d35-567d8a7de34c', 'BANAT_515665', 'BANAT 515665 (PRO 6240 2 PACK)', 250, 5, '7e831a14-955b-47dc-9055-3f263b57e41d', true, '2026-01-07 07:31:51.96446+00', '2026-02-06 10:41:48.468175+00', '96032100', NULL),
	('f5d3980b-3326-48b8-8fb4-27f5addf6748', '5124a51f-2c80-4d47-a5d9-329bd437a06e', 'VINSA_808', 'VINSA 808 (2+2) - Carton (24x12=288 sets)', NULL, 5, '513b5067-8da9-45ef-85fa-b9aa5653ae0f', true, '2026-01-14 10:19:45.510204+00', '2026-02-07 08:06:03.006613+00', '17049090', NULL),
	('1ec7db03-f7fa-47ad-b1c9-e1bdbe1db811', '759deba0-1b12-40df-9290-8a58d1b930a8', 'NIKE_BLACK', 'black slides nike', 2000, 0, '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', true, '2026-02-20 11:35:38.095552+00', '2026-02-20 11:35:38.095552+00', NULL, '98cdb393-b787-4fca-9e93-b825762af0a6');


--
-- Data for Name: customer_inventory; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO "public"."customer_inventory" ("id", "customer_id", "product_id", "sku", "product_name", "quantity", "created_at", "updated_at") VALUES
	('8ef22a0e-5df9-40f5-a476-1477dde0efd5', 'a5cad9c1-0ded-4115-aac2-7c179bee64a2', 'ebe67a37-4163-4230-8693-30522adc8f7d', 'HAIR_DYE_25ML', 'Hair Dye (25ml)', 481, '2026-02-28 10:17:58.254954+00', '2026-02-28 10:30:19.133271+00'),
	('34acd265-8c1e-4de8-85ca-c970cf2f1b59', 'a5cad9c1-0ded-4115-aac2-7c179bee64a2', '25c82ebd-9edd-471b-8769-308663143aae', 'BANAT_511185', 'BANAT 511185 (TRIACTION TOOBRIGHT)', 0, '2026-02-28 10:25:59.931365+00', '2026-02-28 10:32:08.437679+00'),
	('e3fe25d1-e32f-421e-97f6-7705fce68c1f', '3a904019-83a8-43ca-8852-ec1a097afa31', '25c82ebd-9edd-471b-8769-308663143aae', 'BANAT_511185', 'BANAT 511185 (TRIACTION TOOBRIGHT)', 72, '2026-02-28 10:32:08.437679+00', '2026-02-28 10:32:08.437679+00');


--
-- Data for Name: customer_state_price_lists; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- Data for Name: super_stockists; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- Data for Name: distributors; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO "public"."distributors" ("id", "super_stockist_id", "name", "code", "contact_name", "phone", "email", "address", "status", "created_at", "customer_id") VALUES
	('8577533a-b5be-4a5d-8091-9520f8dc5827', NULL, 'Akhil Reddy', NULL, NULL, NULL, NULL, NULL, 'active', '2026-02-27 06:50:16.566761+00', '2958ed2c-cd58-4ac0-a03f-74e0bf2d0bfe');


--
-- Data for Name: inventory_items; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO "public"."inventory_items" ("id", "product_name", "sku", "quantity", "created_at", "updated_at", "product_id", "owner_id") VALUES
	('134dcb63-5d40-42b1-82b4-4c6b71b422ef', 'BANAT 514332 (CHARCOAL)', 'BANAT_514332', 7200, '2026-01-08 10:53:21.5876+00', '2026-01-08 10:53:21.5876+00', 'eda28db7-3427-4b7f-a6ea-6504213671bd', NULL),
	('2a707b69-0f7f-4977-b354-a42f13bd5158', 'BANAT 515696 (MISWAK)', 'BANAT_515696', 7200, '2026-01-08 10:53:21.5876+00', '2026-01-08 10:53:21.5876+00', '02c5d509-4f84-4d50-921c-11e6422c76b1', NULL),
	('1cf92d4a-0e37-4ea3-b087-f589842366e2', 'Banat 515986 (Sweepy Jr.)', 'BANAT_515986', 7200, '2025-12-29 10:45:21.95284+00', '2025-12-29 10:45:21.95284+00', '12489aca-1a63-4703-8131-2ef8c8a8f19a', NULL),
	('da851f85-89b1-47ec-8402-0d023d28fa48', 'Jelly ₹100', 'CONF-JELLY-100', 352000, '2025-12-29 10:45:21.95284+00', '2025-12-29 10:45:21.95284+00', 'a22ded09-947e-42d9-a2aa-dd1b5dba399b', NULL),
	('f66bcf43-54c9-40f7-8f9c-af59c0702176', 'BANAT 516198 (BAMBOO SALT)', 'BANAT_516198', 7200, '2026-01-08 10:53:21.5876+00', '2026-01-08 10:53:21.5876+00', 'f14c8f39-9715-4327-82f9-81144f381873', NULL),
	('bb1dfec1-5446-4646-bfab-2af9fba2c2c4', 'VINSA 104 (1+1) - Carton (48x12=576 sets)', 'VINSA_104', 57600, '2025-12-29 10:45:21.95284+00', '2026-01-19 06:55:27.768286+00', 'ee9051eb-6fa5-41b4-bf8e-21adbba14a23', NULL),
	('323c69dd-d7ad-46c7-8256-418565ee2d96', 'BANAT 516266 (SENSIPLUS PURE SOFT)', 'BANAT_516266', 7200, '2026-01-08 10:53:21.5876+00', '2026-01-08 10:53:21.5876+00', 'cb302bdf-64c7-4716-8398-b7bcba532535', NULL),
	('39ba5e34-ee99-49ae-8078-ef49928582bf', 'Jelly Jar 300/-', 'CONF-JELLY-JAR-300', 352000, '2025-12-27 11:16:56.354074+00', '2025-12-27 11:16:56.354074+00', 'f07768b9-194d-485c-92ee-d41e4437488f', NULL),
	('ad3d82a8-1f03-45c2-80fe-e0dc7ffd431e', 'Magic Cell AA Battery', 'MAGIC_CELL_AA', 99000, '2025-12-29 10:45:21.95284+00', '2026-02-27 07:26:03.099203+00', 'c31aa63f-1318-41ea-b3b7-b6322328fceb', NULL),
	('01d6714b-7c26-434d-9c9a-45756038a4e0', 'Jelly Lollipop', 'CONF-JELLY-LOLLIPOP', 352000, '2025-12-29 10:45:21.95284+00', '2025-12-29 10:45:21.95284+00', '6704d963-ee43-4223-be0d-319dfdd3e7f1', NULL),
	('041df962-7081-45aa-afbc-3c551227523a', 'Juicy Strawberry', 'CONF-JUICY-STRAWBERRY', 352000, '2025-12-29 10:45:21.95284+00', '2025-12-29 10:45:21.95284+00', '1e5409d1-7b90-402f-a378-5defb5e69f0f', NULL),
	('1827be3d-0768-4762-b37e-fabab407397c', 'Lollipop (MRP 2/-)', 'CONF-LOLLIPOP-MRP-2', 352000, '2025-12-27 11:16:56.354074+00', '2025-12-27 11:16:56.354074+00', '9d988a1b-165e-4752-9ee4-9b8165ec9c6d', NULL),
	('43ec1b27-6309-4905-b0ed-dfd295eb9e18', 'Imli Goli', 'CONF-IMLI-GOLI', 351999, '2025-12-29 10:45:21.95284+00', '2026-01-22 12:05:12.491177+00', '1132a748-8e6a-4cbe-bd2e-b631b08c5299', NULL),
	('aab8d757-387e-4487-a363-5aee88cd66ce', 'BANAT 511185 (TRIACTION TOOBRIGHT)', 'BANAT_511185', 7128, '2026-01-08 10:53:21.5876+00', '2026-02-28 10:25:59.931365+00', '25c82ebd-9edd-471b-8769-308663143aae', NULL),
	('9109eb2e-9eb9-430f-bd17-697ee5a3cccd', 'Lollipop Pillow Pouch', 'CONF-LOLLIPOP-PILLOW-POUCH', 352000, '2025-12-29 10:45:21.95284+00', '2025-12-29 10:45:21.95284+00', 'a64da10d-c7f2-4c56-8d5c-c7ac93874af3', NULL),
	('4f807e8c-dd2c-4703-bbc0-985d9c561d49', 'Hair Dye (25ml)', 'HAIR_DYE_25ML', 47040, '2025-12-29 10:45:21.95284+00', '2026-02-28 10:30:19.133271+00', 'ebe67a37-4163-4230-8693-30522adc8f7d', NULL),
	('047abb82-dcb9-48fb-975b-9f6e0fdb6385', 'TEST_ITEM', 'TEST-1', 70, '2025-12-23 10:21:50.206136+00', '2025-12-24 09:59:08.454522+00', NULL, NULL),
	('8fa76a5d-9b7b-4579-81fb-90a56aae5998', 'PAE01&PAE04 (25/-)', 'PAE01-PAE04-25', 0, '2025-12-29 10:45:21.95284+00', '2025-12-29 10:45:21.95284+00', NULL, NULL),
	('24cb0441-ca45-4369-af30-ae1f472940cd', 'Lollipop ₹10', 'CONF-LOLLIPOP-10', 0, '2025-12-29 10:45:21.95284+00', '2025-12-29 10:45:21.95284+00', NULL, NULL),
	('b99c765d-9f47-4089-9bbb-b8c900070cf8', 'Mango Candy', 'CONF-MANGO-CANDY', 352000, '2025-12-29 10:45:21.95284+00', '2025-12-29 10:45:21.95284+00', '6dfd3869-3f42-420d-a8b5-14db9d79ebbc', NULL),
	('8fb05d4b-2390-4032-a771-66205d593ca2', 'Choco Eclairs', 'CONF-CHOCO-ECLAIRS', 352000, '2025-12-27 11:16:56.354074+00', '2026-02-09 06:22:37.668043+00', '4b8b9dcc-066d-4e3e-8f7d-3d01d008c500', NULL),
	('b92114a2-1097-4788-ad0b-3978618d70ed', 'Coconut Candy', 'CONF-COCONUT-CANDY', 352000, '2025-12-29 10:45:21.95284+00', '2025-12-29 10:45:21.95284+00', '8b6e4f30-55dd-45e1-bb23-d219be42cb3b', NULL),
	('52d219c0-ef3c-4594-a588-80cf5e2bff09', 'Coco Bite', 'CONF-COCO-BITE', 352000, '2025-12-29 10:45:21.95284+00', '2025-12-29 10:45:21.95284+00', '54d5a20b-fe0b-4560-93cd-47b72affb71e', NULL),
	('ddeec3e7-8edc-438f-9992-08ba677e0beb', 'Coffee Candy', 'CONF-COFFEE-CANDY', 352000, '2025-12-29 10:45:21.95284+00', '2025-12-29 10:45:21.95284+00', '12944b53-a0ec-4b23-8f85-26987652bec7', NULL),
	('10ba8887-316d-4b46-a44a-0c2da613a14c', 'Coffee Time', 'CONF-COFFEE-TIME', 352000, '2025-12-29 10:45:21.95284+00', '2025-12-29 10:45:21.95284+00', '17daa5c0-9f5a-4a67-9e71-3c21f0e8f18a', NULL),
	('7ce66f7e-f57f-41b0-aeea-8a17cc47f24a', 'Milk Eclairs', 'CONF-MILK-ECLAIRS', 352000, '2025-12-29 10:45:21.95284+00', '2025-12-29 10:45:21.95284+00', 'f8ff0e9b-a5f2-4b87-8a58-0ed87838018b', NULL),
	('adca64eb-5e89-444f-be1e-8727d1177015', 'Enrich Orange Jar', 'CONF-ENRICH-ORANGE-JAR', 352000, '2025-12-29 10:45:21.95284+00', '2025-12-29 10:45:21.95284+00', '4603d122-804b-4eae-916b-2846ea09ecb1', NULL),
	('9c287759-a40b-4aab-8bae-c372aca079a3', 'Mint Ball Candy', 'CONF-MINT-BALL-CANDY', 352000, '2025-12-29 10:45:21.95284+00', '2025-12-29 10:45:21.95284+00', '7097e26c-64ba-44fb-a702-237d1d6bca0e', NULL),
	('aa39929f-2381-4a29-80e9-d5dcee008d52', 'Mix Fruit Ball Candy', 'CONF-MIX-FRUIT-BALL-CANDY', 352000, '2025-12-29 10:45:21.95284+00', '2025-12-29 10:45:21.95284+00', '0bc8e766-f61a-44c2-85b3-18c335ba1c3d', NULL),
	('bae0721b-4fd7-4b0d-b990-4b8eeb1c9ac8', 'Enrich Strawberry Jar', 'CONF-ENRICH-STRAWBERRY-JAR', 352000, '2025-12-29 10:45:21.95284+00', '2025-12-29 10:45:21.95284+00', '174bf9e7-b99f-4c69-b3d0-b57dbe9817de', NULL),
	('a59c8b5e-a2e4-4678-bb1b-29682f3356e0', 'Enrich Strawberry Pouch', 'CONF-ENRICH-STRAWBERRY-POUCH', 352000, '2025-12-29 10:45:21.95284+00', '2025-12-29 10:45:21.95284+00', 'a6327399-dd9c-485a-b9b7-651644bb1d60', NULL),
	('1323b5df-a5b7-4cc3-a2c9-6db62c5660b2', 'BANAT 511412 (TRIACTION TOOFRESH)', 'BANAT_511412', 7200, '2026-01-08 10:53:21.5876+00', '2026-01-08 10:53:21.5876+00', '2a924222-16ab-477c-b504-53b1df64af86', NULL),
	('ff7148b2-cbb1-4505-a40b-32f0c0423ccf', 'BANAT 512152 (BANAT RELAXION)', 'BANAT_512152', 7200, '2026-01-08 10:53:21.5876+00', '2026-01-08 10:53:21.5876+00', 'a05fc306-e699-42c8-835e-244fa203e018', NULL),
	('22a55059-bc3e-4a61-95c1-14005b1e1df9', 'BANAT 513190 (UFO KIDS)', 'BANAT_513190', 7200, '2026-01-08 10:53:21.5876+00', '2026-01-08 10:53:21.5876+00', '3b5e83e3-ada0-4019-a041-af6cb12b9dcd', NULL),
	('d65bc81c-4c2a-4586-8948-e57dd281ec86', 'Enrich Vanilla Jar', 'CONF-ENRICH-VANILLA-JAR', 352000, '2025-12-29 10:45:21.95284+00', '2025-12-29 10:45:21.95284+00', '7b1ef263-5d23-49cd-bee2-b1bcbd749520', NULL),
	('561cd6dc-8f43-4a94-b343-a4a91560fcdb', 'Enrich Kunafa Jar', 'CONF-ENRICH-KUNAFA-JAR', 348480, '2025-12-29 10:45:21.95284+00', '2026-02-27 09:43:12.684894+00', 'd4552a21-983a-48b4-acb4-6322e652b721', NULL),
	('9387e784-b00b-415b-b2bc-c9b1cdb0f42b', 'Enrich Vanilla Pouch', 'CONF-ENRICH-VANILLA-POUCH', 352000, '2025-12-29 10:45:21.95284+00', '2025-12-29 10:45:21.95284+00', '3f47e9f2-4c92-4ae9-a365-e4b2cba6b291', NULL),
	('670a5668-f2cb-408b-b61d-1ae0060d033c', 'Fruit Lollipop', 'CONF-FRUIT-LOLLIPOP', 352000, '2025-12-29 10:45:21.95284+00', '2025-12-29 10:45:21.95284+00', '87cbfcfa-e4ad-4835-bc6d-26e4b3ac0d50', NULL),
	('1aaad8f4-bd0f-43be-81be-5d15e8ff2d9f', 'Hearties', 'CONF-HEARTIES', 352000, '2025-12-29 10:45:21.95284+00', '2025-12-29 10:45:21.95284+00', '4ebef7d7-1ada-4fc0-b91f-57c998e6b986', NULL),
	('00cb5c16-9182-4a4b-9fcc-9c5b4d61ea6b', 'BANAT 511117 (DINO KIDS)', 'BANAT_511117', 7128, '2026-01-08 10:53:21.5876+00', '2026-02-27 09:43:12.684894+00', 'cae19350-6971-44bc-b718-8a890155160c', NULL),
	('8046036b-451b-4eff-8508-04e150e467c6', 'Lollipop ₹5', 'CONF-LOLLIPOP-5', 348480, '2025-12-29 10:45:21.95284+00', '2026-02-27 09:43:12.684894+00', 'a58edab7-b51c-41ee-8b89-ab15b9d92d7b', NULL),
	('c67b6bf9-a2fd-41f3-833a-f4b544b273f0', 'VINSA 401 (1+1) - Carton (48x12=576 sets)', 'VINSA_401', 57600, '2026-01-19 06:55:27.768286+00', '2026-01-19 06:55:27.768286+00', 'a5547993-93ed-4e3e-93bd-d741ed98d8f3', NULL),
	('27d18a8f-df27-49cb-adf4-f3d53fd29649', 'VINSA PAE01 (25/-) - Carton (60 sheets x 12 packs)', 'PAE01', 352000, '2026-01-19 06:19:29.983204+00', '2026-01-19 06:55:27.768286+00', '0cfa526f-326f-40f3-83d8-b455748fb653', NULL),
	('4972e95f-0927-437d-9caa-020779ea4e33', 'VINSA PAE04 (25/-) - Carton (60 sheets x 12 packs)', 'PAE04', 352000, '2026-01-19 06:55:27.768286+00', '2026-01-19 06:55:27.768286+00', 'b4ee1464-a318-4b60-bb8b-006ed705f0c1', NULL),
	('ff5a7a35-388e-42cb-a43f-d2ca0af9925e', 'BANAT 515665 (PRO 6240 2 PACK)', 'BANAT_515665', 7200, '2026-01-08 10:53:21.5876+00', '2026-01-08 10:53:21.5876+00', '98720167-bb8b-4907-b855-2f8cfb1187bc', NULL),
	('7c8be630-a891-4385-b524-5b80d8cb06cb', 'BANAT 515825 (ULTRA WHITE BOXED)', 'BANAT_515825', 7200, '2026-01-08 10:53:21.5876+00', '2026-01-08 10:53:21.5876+00', '8af0c1c9-14e6-4151-a6b5-33a7596d447c', NULL),
	('ecda6238-0108-497e-a98b-2725e3174873', 'BANAT 516181 (PRO 12540 ULTRASOFT)', 'BANAT_516181', 7200, '2026-01-08 10:53:21.5876+00', '2026-01-08 10:53:21.5876+00', 'd15e29d5-5f71-4303-9ca7-f897bce25004', NULL),
	('78183e02-4c0e-40a7-8be4-03b6da5e2ac3', 'BANAT 522343 (TRIACTION WHITENESS)', 'BANAT_522343', 7200, '2026-01-08 10:53:21.5876+00', '2026-01-08 10:53:21.5876+00', '1a033fcf-d0a8-48c4-997d-f163de07ce8c', NULL),
	('8de4c3af-0180-4722-bb6e-1659aa42b2ca', 'BANAT 525689 (JR. HOUR GLASS)', 'BANAT_525689', 7200, '2026-01-08 10:53:21.5876+00', '2026-01-08 10:53:21.5876+00', 'fb91a849-c7b1-4d47-9c51-b51e7b6f982f', NULL),
	('d49012dd-e44f-4bb0-b673-70cce9c639b0', 'shoes', 'SHOES_1', 2000, '2026-02-16 11:18:29.263137+00', '2026-02-16 11:18:29.263137+00', 'e8f8fa97-7e70-496c-aafa-70856888c83d', NULL),
	('a041c6d5-36ab-48e4-9c88-21a4aa338931', 'Rainbow Lollipop ₹10', 'CONF-RAINBOW-LOLLIPOP-10', 352000, '2026-01-12 11:24:50.984509+00', '2026-01-12 11:24:50.984509+00', '136cbae5-835c-4207-8dbb-f1d90eca3ce2', NULL),
	('e245d568-b505-4f79-8825-4b759a9da903', 'crocs black', 'BLACK_CROCS', 0, '2026-02-20 10:30:52.887752+00', '2026-02-20 10:30:52.887752+00', '9f2a7e5c-51ee-4c64-88eb-de1f6efd2a9b', NULL),
	('28311023-b593-4b49-91b2-2f71d59a22d0', 'black slides nike', 'NIKE_BLACK', 0, '2026-02-20 11:36:27.083879+00', '2026-02-20 11:36:27.083879+00', '1ec7db03-f7fa-47ad-b1c9-e1bdbe1db811', NULL),
	('0e37679a-b9df-4ccf-b6e7-ffa6bd432c34', 'everyday', 'EVERYDAY', 100000, '2026-02-17 07:07:18.186041+00', '2026-02-28 07:39:10.911824+00', '3904e831-9b65-4794-85da-c653fe45411c', NULL),
	('05742179-8dce-492a-ab50-efa09c0418cd', 'hair shampoo', 'Hair_Shampoo_20', 0, '2026-02-16 08:31:28.668138+00', '2026-02-16 08:31:28.668138+00', 'b24db50e-a3a3-4b65-81a6-1082988f8d89', NULL),
	('a9485dcc-133b-4706-88c9-ba99c0a29ef2', 'shampoo', 'HAIR_SHAMPOO_20', 0, '2026-02-16 10:27:08.804823+00', '2026-02-16 10:27:08.804823+00', '809e0e75-7a7b-4df9-a970-aa18ff665d80', NULL),
	('cb6ac334-9f55-4a98-bad1-b3387e75a3a2', 'shampoo21', 'HAIR_SHAMPOO_21', 0, '2026-02-16 10:41:54.958353+00', '2026-02-16 10:41:54.958353+00', '47b3ab18-7bf9-48a3-b6f4-bafc0d770fd8', NULL),
	('88a8022d-580f-43f6-9a44-6f2ced5f7335', 'slippers', 'SLIPPERS_300', 0, '2026-02-16 11:02:00.977009+00', '2026-02-16 11:02:00.977009+00', '1fb41a3c-2d38-4a86-aa4e-2c9d742e00fa', NULL),
	('590ddbd8-3ec2-422d-8485-6ab74ec04483', 'shampoo22', 'HAIR_SHAMPOO_22', 0, '2026-02-16 11:07:09.888175+00', '2026-02-16 11:07:09.888175+00', 'e420a9f8-409d-4608-886f-629e92684b8d', NULL),
	('59d67593-c2c7-4d94-9adb-d680920dd09b', 'shampoo', 'HAIR_SHAMPOO', 0, '2026-02-17 05:21:21.953138+00', '2026-02-17 05:21:21.953138+00', '44f40d93-a637-4d05-aa7c-46b98d929208', NULL),
	('343d7445-2178-4d8b-b4aa-7c0dce2d35eb', 'VINSA 105 (3+2) - Carton (24x12=288 sets)', 'VINSA_105', 28800, '2026-01-19 06:55:27.768286+00', '2026-01-19 06:55:27.768286+00', 'e4bce538-dd19-4a8c-aff0-922f891c7fea', NULL),
	('5425f6ed-d577-49e8-800f-0a2a3dd2cfa8', 'VINSA 808 (2+2) - Carton (24x12=288 sets)', 'VINSA_808', 28800, '2026-01-19 06:55:27.768286+00', '2026-01-19 06:55:27.768286+00', 'f5d3980b-3326-48b8-8fb4-27f5addf6748', NULL),
	('306a89fc-2fe4-4588-9ab5-82b918dc551d', 'VINSA PAC01 (25/-) - Carton (60 sheets x 12 packs)', 'PAC01', 352000, '2026-01-19 06:22:38.878421+00', '2026-01-19 06:55:27.768286+00', '9b368e22-17b9-4901-a5bb-e8d24c1cd417', NULL);


--
-- Data for Name: orders; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO "public"."orders" ("id", "order_number", "customer_name", "created_by", "status", "total_amount", "created_at", "updated_at", "paid_amount", "payment_status", "dispatched_quantity", "dispatch_status", "cancelled_at", "cancelled_by", "cancel_reason", "customer_id", "price_list_id", "customer_level_snapshot", "invoice_id", "invoice_status", "deleted_at", "deletion_reason", "seller_id") VALUES
	('a6b3fa93-d182-4bc5-93d9-e38b85c0031b', 'ORD-004', 'bharath', 'c5abfa56-f594-4353-8370-32ff347ae623', 'completed', 6783.84, '2026-02-28 10:31:36.943701+00', '2026-02-28 10:32:08.437679+00', 1123.03, 'partial', 72, 'dispatched', NULL, NULL, NULL, '3a904019-83a8-43ca-8852-ec1a097afa31', '949695db-7393-4867-87a9-cf8fde6e647e', NULL, NULL, 'invoiced', NULL, NULL, 'a5cad9c1-0ded-4115-aac2-7c179bee64a2'),
	('2ac06dff-17ef-4368-96b4-e0de0ee58bae', 'ORD-005', 'Chintu Goud', '507ffe10-d495-44de-95d4-6a85d426e955', 'draft', 4480.00, '2026-02-28 10:52:36.14865+00', '2026-02-28 10:52:36.334228+00', 0.00, 'unpaid', 0, 'not_dispatched', NULL, NULL, NULL, 'a5cad9c1-0ded-4115-aac2-7c179bee64a2', '949695db-7393-4867-87a9-cf8fde6e647e', 'cf', NULL, 'not_invoiced', NULL, NULL, NULL),
	('5477b78d-0c94-4a02-827a-0162491dfad7', 'ORD-002', 'Chintu Goud', 'c0442f1f-0c4f-4936-84f4-34561dcb88ba', 'completed', 6586.56, '2026-02-28 09:54:25.303288+00', '2026-02-28 10:25:59.931365+00', 915.89, 'partial', 72, 'dispatched', NULL, NULL, NULL, 'a5cad9c1-0ded-4115-aac2-7c179bee64a2', '949695db-7393-4867-87a9-cf8fde6e647e', NULL, NULL, 'invoiced', NULL, NULL, NULL),
	('dec50904-91db-4401-ba68-e35c933dd102', 'ORD-003', 'Chintu Goud', 'c0442f1f-0c4f-4936-84f4-34561dcb88ba', 'completed', 7041.60, '2026-02-28 10:29:32.77196+00', '2026-02-28 10:30:19.133271+00', 3309.09, 'partial', 480, 'dispatched', NULL, NULL, NULL, 'a5cad9c1-0ded-4115-aac2-7c179bee64a2', '949695db-7393-4867-87a9-cf8fde6e647e', NULL, NULL, 'invoiced', NULL, NULL, NULL);


--
-- Data for Name: inventory_transactions; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO "public"."inventory_transactions" ("id", "item_id", "transaction_type", "quantity", "reference_order_id", "created_by", "created_at", "from_owner_type", "from_owner_id", "to_owner_type", "to_owner_id", "reference_type", "reference_id") VALUES
	('c31229d6-bd40-4089-a01c-1cd29abaa28b', '134dcb63-5d40-42b1-82b4-4c6b71b422ef', 'outward', 1, NULL, 'ed3d8364-36bd-4394-ad2e-a430c7d1e007', '2026-02-28 10:17:38.722905+00', NULL, NULL, NULL, NULL, NULL, NULL),
	('6e39af0c-d209-4b4d-b0eb-0467ecd93eb8', 'aab8d757-387e-4487-a363-5aee88cd66ce', 'outward', 72, '5477b78d-0c94-4a02-827a-0162491dfad7', '507ffe10-d495-44de-95d4-6a85d426e955', '2026-02-28 10:25:59.931365+00', NULL, NULL, NULL, NULL, NULL, NULL),
	('37f0403c-d9de-4cab-9247-f545d2aa53c0', '4f807e8c-dd2c-4703-bbc0-985d9c561d49', 'outward', 480, 'dec50904-91db-4401-ba68-e35c933dd102', '507ffe10-d495-44de-95d4-6a85d426e955', '2026-02-28 10:30:19.133271+00', NULL, NULL, NULL, NULL, NULL, NULL),
	('7b736978-72cf-480d-889e-713a32155a24', 'aab8d757-387e-4487-a363-5aee88cd66ce', 'outward', 72, 'a6b3fa93-d182-4bc5-93d9-e38b85c0031b', 'c0442f1f-0c4f-4936-84f4-34561dcb88ba', '2026-02-28 10:32:08.437679+00', NULL, NULL, NULL, NULL, NULL, NULL);


--
-- Data for Name: invoices; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO "public"."invoices" ("id", "invoice_number", "order_id", "gst_type", "subtotal", "gst_amount", "total_amount", "status", "created_at", "paid_amount", "balance_due", "payment_status", "discount_type", "discount_value", "discount_amount", "gst_rate", "category_name", "updated_at", "customer_id", "seller_id") VALUES
	('de873ee3-80f2-456b-ab3d-b3f55ea6c51b', 'INV-002', '5477b78d-0c94-4a02-827a-0162491dfad7', 'IGST', 6586.56, 329.33, 6915.89, 'pending', '2026-02-28 09:55:52.391183+00', 0, 0, 'unpaid', NULL, NULL, NULL, 5.00, 'Banat-Toothbrushes', '2026-02-28 09:55:52.391183+00', 'a5cad9c1-0ded-4115-aac2-7c179bee64a2', NULL),
	('fb87d118-b8b4-4d24-8ee7-f56e12188113', 'INV-003', 'dec50904-91db-4401-ba68-e35c933dd102', 'IGST', 7041.60, 1267.49, 8309.09, 'pending', '2026-02-28 10:29:59.683562+00', 0, 0, 'unpaid', NULL, NULL, NULL, 18.00, 'Hair Dye', '2026-02-28 10:29:59.683562+00', 'a5cad9c1-0ded-4115-aac2-7c179bee64a2', NULL),
	('b4cadef1-64ed-402e-aeef-ba6adca25e9b', 'INV-004', 'a6b3fa93-d182-4bc5-93d9-e38b85c0031b', 'IGST', 6783.84, 339.19199999999995, 7123.032, 'generated', '2026-02-28 10:31:48.409024+00', 1123.032, 6000, 'partial', 'amount', 0, 0, 5.00, NULL, '2026-02-28 10:31:48.409024+00', '3a904019-83a8-43ca-8852-ec1a097afa31', 'a5cad9c1-0ded-4115-aac2-7c179bee64a2');


--
-- Data for Name: order_items; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO "public"."order_items" ("id", "order_id", "inventory_item_id", "quantity", "unit_price", "created_at", "order_uom_id", "base_quantity", "pcs_per_jar_snapshot", "jar_per_carton_snapshot") VALUES
	('e5dfaa52-6712-44b5-9ea7-7915bd2c9504', '5477b78d-0c94-4a02-827a-0162491dfad7', 'aab8d757-387e-4487-a363-5aee88cd66ce', 1, 6586.56, '2026-02-28 09:54:25.384309+00', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', NULL, NULL, 72),
	('d1e34220-52bb-48ea-ac36-6bb5bab4db07', 'dec50904-91db-4401-ba68-e35c933dd102', '4f807e8c-dd2c-4703-bbc0-985d9c561d49', 1, 7041.60, '2026-02-28 10:29:32.869584+00', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', NULL, NULL, 480),
	('510afc62-aefd-4eba-a6ce-e4fec512c412', 'a6b3fa93-d182-4bc5-93d9-e38b85c0031b', 'aab8d757-387e-4487-a363-5aee88cd66ce', 1, 6783.84, '2026-02-28 10:31:37.051899+00', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', NULL, NULL, 72),
	('66f084d9-3835-49af-8be3-c74c8ce86a6d', '2ac06dff-17ef-4368-96b4-e0de0ee58bae', 'ad3d82a8-1f03-45c2-80fe-e0dc7ffd431e', 1, 4480.00, '2026-02-28 10:52:36.334228+00', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', NULL, NULL, 1000);


--
-- Data for Name: invoice_items; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO "public"."invoice_items" ("id", "invoice_id", "order_item_id", "sku", "product_name", "hsn_sac", "mrp", "cartons", "jar_per_carton", "pcs_per_jar", "qty_pcs", "jar_price", "carton_price", "line_subtotal", "gst_percent", "gst_line_amount", "line_total", "created_at", "uom_code") VALUES
	('c6928da8-e819-4766-8c7b-a65f75fd7d81', 'de873ee3-80f2-456b-ab3d-b3f55ea6c51b', 'e5dfaa52-6712-44b5-9ea7-7915bd2c9504', 'BANAT_511185', 'BANAT 511185 (TRIACTION TOOBRIGHT)', '', 0, 1, 72, 1, 72, 91.4800000000000000, 6586.56, 6586.56, 5.00, 329.33, 6915.89, '2026-02-28 09:55:52.391183+00', 'CARTON'),
	('67eb736a-a54e-440d-9784-0c8a40ebee7a', 'fb87d118-b8b4-4d24-8ee7-f56e12188113', 'd1e34220-52bb-48ea-ac36-6bb5bab4db07', 'HAIR_DYE_25ML', 'Hair Dye (25ml)', '', 0, 1, 480, 1, 480, 14.6700000000000000, 7041.60, 7041.60, 18.00, 1267.49, 8309.09, '2026-02-28 10:29:59.683562+00', 'CARTON');


--
-- Data for Name: profiles; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO "public"."profiles" ("id", "full_name", "role", "status", "created_at", "updated_at", "must_set_password", "customer_id") VALUES
	('ed3d8364-36bd-4394-ad2e-a430c7d1e007', '', 'operations_admin', 'active', '2026-02-17 11:03:47.31864+00', '2026-02-17 11:04:39.061712+00', false, NULL),
	('c5abfa56-f594-4353-8370-32ff347ae623', 'bharath', 'customer', 'active', '2026-02-19 11:22:50.53648+00', '2026-02-19 11:22:52.33747+00', false, '3a904019-83a8-43ca-8852-ec1a097afa31'),
	('c0442f1f-0c4f-4936-84f4-34561dcb88ba', 'Chintu Goud', 'customer', 'active', '2026-02-21 07:59:40.162099+00', '2026-02-21 07:59:41.045386+00', false, 'a5cad9c1-0ded-4115-aac2-7c179bee64a2'),
	('cc984efb-3708-4e6a-855c-f0c6b5b2fe6b', 'Akhil Reddy', 'customer', 'active', '2026-02-27 06:50:15.430041+00', '2026-02-27 06:50:16.379543+00', false, '2958ed2c-cd58-4ac0-a03f-74e0bf2d0bfe'),
	('507ffe10-d495-44de-95d4-6a85d426e955', '', 'superadmin', 'active', '2025-12-12 11:56:01.010643+00', '2025-12-25 12:03:40.605533+00', false, NULL),
	('35655918-793c-464e-a7c7-dbce5e31b586', '', 'operations_admin', 'active', '2025-12-16 08:03:23.531759+00', '2025-12-25 12:14:57.247343+00', false, NULL),
	('e6327c2d-46b0-43d9-af90-55ec999837e9', '', 'finance_admin', 'active', '2025-12-23 11:45:09.835944+00', '2025-12-25 12:14:57.247343+00', false, NULL),
	('fd13ec5f-f3be-4660-a946-fa62be29088e', '', 'mis_admin', 'active', '2025-12-17 09:49:31.727436+00', '2025-12-25 12:14:57.247343+00', false, NULL),
	('655cefcb-e9a6-4cb0-b54e-35dae12ca0ec', '', 'readonly_admin', 'active', '2025-12-16 12:04:45.234336+00', '2026-01-20 05:32:40.563439+00', false, NULL);


--
-- Data for Name: order_dispatches; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO "public"."order_dispatches" ("id", "order_id", "product_id", "quantity", "dispatched_by", "created_at", "inventory_item_id", "is_reversed", "reversed_at", "reversed_reason", "reversed_by") VALUES
	('e1ff4982-0ea6-4359-baef-a90f83bbe95b', '5477b78d-0c94-4a02-827a-0162491dfad7', NULL, 72, '507ffe10-d495-44de-95d4-6a85d426e955', '2026-02-28 10:25:59.931365+00', 'aab8d757-387e-4487-a363-5aee88cd66ce', false, NULL, NULL, NULL),
	('5cbef599-df7a-4839-97d3-9079edfb2a86', 'dec50904-91db-4401-ba68-e35c933dd102', NULL, 480, '507ffe10-d495-44de-95d4-6a85d426e955', '2026-02-28 10:30:19.133271+00', '4f807e8c-dd2c-4703-bbc0-985d9c561d49', false, NULL, NULL, NULL),
	('9dd7d5fc-894f-4477-8320-e1ff7be97f87', 'a6b3fa93-d182-4bc5-93d9-e38b85c0031b', '25c82ebd-9edd-471b-8769-308663143aae', 72, 'c0442f1f-0c4f-4936-84f4-34561dcb88ba', '2026-02-28 10:32:08.437679+00', 'aab8d757-387e-4487-a363-5aee88cd66ce', false, NULL, NULL, NULL);


--
-- Data for Name: order_payments; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO "public"."order_payments" ("id", "order_id", "amount", "payment_mode", "reference_note", "created_by", "created_at", "receipt_no", "status", "balance_after_receipt", "remarks", "payment_date", "voided_at", "voided_by", "void_reason", "customer_id", "seller_id") VALUES
	('d58495c2-d6cf-4d3d-8ed9-2315d6d48637', '5477b78d-0c94-4a02-827a-0162491dfad7', 915.89, 'cash', 'done', '507ffe10-d495-44de-95d4-6a85d426e955', '2026-02-28 09:56:24.204166+00', 'RCPT-0059', 'POSTED', NULL, NULL, '2026-02-28', NULL, NULL, NULL, NULL, NULL),
	('bc1b887d-2848-4947-ab8c-e258f01d2b71', 'dec50904-91db-4401-ba68-e35c933dd102', 3309.09, 'cash', NULL, '507ffe10-d495-44de-95d4-6a85d426e955', '2026-02-28 10:30:14.375094+00', 'RCPT-0060', 'POSTED', NULL, NULL, '2026-02-28', NULL, NULL, NULL, NULL, NULL),
	('e8a7ec09-ee16-42fc-9b16-dc587c6ef734', 'a6b3fa93-d182-4bc5-93d9-e38b85c0031b', 1123.03, 'cash', NULL, 'c0442f1f-0c4f-4936-84f4-34561dcb88ba', '2026-02-28 10:32:02.03037+00', 'RCPT-0061', 'POSTED', NULL, NULL, '2026-02-28', NULL, NULL, NULL, '3a904019-83a8-43ca-8852-ec1a097afa31', 'a5cad9c1-0ded-4115-aac2-7c179bee64a2');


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
-- Data for Name: price_list_items; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO "public"."price_list_items" ("id", "price_list_id", "product_id", "price_uom_id", "base_price", "gst_amount", "created_at") VALUES
	('071e8a16-fc93-4214-98b4-7a1a6fe9796f', '949695db-7393-4867-87a9-cf8fde6e647e', '24901b00-cab2-4219-b8c3-befdfaeeaa59', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', 4, NULL, '2026-02-28 07:43:34.284924+00'),
	('e08dc431-e01e-4f2e-8480-3cad2bc1618d', '85dd350e-2cc9-49cf-9e5b-e8ee124c6fa0', '1e5409d1-7b90-402f-a378-5defb5e69f0f', '41fd7812-9729-4a40-803b-61d53593d5c6', 1883.36, NULL, '2025-12-31 07:55:08.669105+00'),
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
	('0a916f5c-5e3a-496f-8921-88a1452e7129', '949695db-7393-4867-87a9-cf8fde6e647e', 'e4bce538-dd19-4a8c-aff0-922f891c7fea', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', 0, NULL, '2026-02-13 10:31:20.875182+00'),
	('b706bf1c-3ac6-4517-839e-2133eeef6b95', '949695db-7393-4867-87a9-cf8fde6e647e', 'f5d3980b-3326-48b8-8fb4-27f5addf6748', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', 0, NULL, '2026-02-13 10:31:20.875182+00'),
	('aae292ff-9c20-4a20-ad78-f9f34ceafa37', '949695db-7393-4867-87a9-cf8fde6e647e', 'bbedb0ba-b664-45d1-a810-bdb8f21986ec', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', 200, NULL, '2026-02-17 10:45:35.479684+00'),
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
	('76c9cfd8-6c25-4a28-8f7e-a48df5c54d16', '949695db-7393-4867-87a9-cf8fde6e647e', 'cae19350-6971-44bc-b718-8a890155160c', '7e831a14-955b-47dc-9055-3f263b57e41d', NULL, NULL, '2026-01-09 09:42:27.572646+00'),
	('208a4edc-782a-417a-8d62-6878d2c4347b', '949695db-7393-4867-87a9-cf8fde6e647e', '9f2a7e5c-51ee-4c64-88eb-de1f6efd2a9b', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', 300, NULL, '2026-02-20 10:27:20.933367+00'),
	('831fb35f-c626-456b-b3a6-0b695935afea', '949695db-7393-4867-87a9-cf8fde6e647e', 'c31aa63f-1318-41ea-b3b7-b6322328fceb', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', 4.48, NULL, '2026-01-09 09:42:27.572646+00'),
	('30195a86-4936-423d-a06a-a8a01088c987', '949695db-7393-4867-87a9-cf8fde6e647e', 'ebe67a37-4163-4230-8693-30522adc8f7d', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', NULL, NULL, '2026-01-09 09:42:27.572646+00'),
	('dc2ca3ae-e214-46fb-b6f9-4cd646ec304e', '949695db-7393-4867-87a9-cf8fde6e647e', '1a033fcf-d0a8-48c4-997d-f163de07ce8c', '7e831a14-955b-47dc-9055-3f263b57e41d', NULL, NULL, '2026-01-09 09:42:27.572646+00'),
	('07f77c76-cae9-422b-b884-2596d8951e8f', '949695db-7393-4867-87a9-cf8fde6e647e', '3b5e83e3-ada0-4019-a041-af6cb12b9dcd', '7e831a14-955b-47dc-9055-3f263b57e41d', NULL, NULL, '2026-01-09 09:42:27.572646+00'),
	('aee33dda-2d89-46f7-b98a-aafe93818cbb', '949695db-7393-4867-87a9-cf8fde6e647e', 'a05fc306-e699-42c8-835e-244fa203e018', '7e831a14-955b-47dc-9055-3f263b57e41d', NULL, NULL, '2026-01-09 09:42:27.572646+00'),
	('498da4a3-19e2-48ae-9cb2-15c6d7838d5a', '949695db-7393-4867-87a9-cf8fde6e647e', 'f14c8f39-9715-4327-82f9-81144f381873', '7e831a14-955b-47dc-9055-3f263b57e41d', NULL, NULL, '2026-01-09 09:42:27.572646+00'),
	('0234ed00-c6a5-49f5-afaa-1112ec59d201', '949695db-7393-4867-87a9-cf8fde6e647e', 'fb91a849-c7b1-4d47-9c51-b51e7b6f982f', '7e831a14-955b-47dc-9055-3f263b57e41d', NULL, NULL, '2026-01-09 09:42:27.572646+00'),
	('d88e0231-df3a-4f40-aaf4-4858203a6837', '949695db-7393-4867-87a9-cf8fde6e647e', '98720167-bb8b-4907-b855-2f8cfb1187bc', '7e831a14-955b-47dc-9055-3f263b57e41d', NULL, NULL, '2026-01-09 09:42:27.572646+00'),
	('590d8055-9a3e-4084-801e-9b467d708e06', '949695db-7393-4867-87a9-cf8fde6e647e', '25c82ebd-9edd-471b-8769-308663143aae', '7e831a14-955b-47dc-9055-3f263b57e41d', NULL, NULL, '2026-01-09 09:42:27.572646+00'),
	('fc3cad0e-c971-4322-ae6b-b869d67fb11d', '949695db-7393-4867-87a9-cf8fde6e647e', '2a924222-16ab-477c-b504-53b1df64af86', '7e831a14-955b-47dc-9055-3f263b57e41d', NULL, NULL, '2026-01-09 09:42:27.572646+00'),
	('ec4931ef-8373-40a1-a5fe-50e8ab389e53', '949695db-7393-4867-87a9-cf8fde6e647e', 'd15e29d5-5f71-4303-9ca7-f897bce25004', '7e831a14-955b-47dc-9055-3f263b57e41d', NULL, NULL, '2026-01-09 09:42:27.572646+00'),
	('de8df13d-6bc3-4a58-9da2-87e2f3e4d1cc', '949695db-7393-4867-87a9-cf8fde6e647e', 'eda28db7-3427-4b7f-a6ea-6504213671bd', '7e831a14-955b-47dc-9055-3f263b57e41d', NULL, NULL, '2026-01-09 09:42:27.572646+00'),
	('ce8716c2-a909-4a8e-93e8-80e6985d1c92', '949695db-7393-4867-87a9-cf8fde6e647e', 'cb302bdf-64c7-4716-8398-b7bcba532535', '7e831a14-955b-47dc-9055-3f263b57e41d', NULL, NULL, '2026-01-09 09:42:27.572646+00'),
	('5de270ad-787d-4058-8fc4-496f3e431092', '949695db-7393-4867-87a9-cf8fde6e647e', '02c5d509-4f84-4d50-921c-11e6422c76b1', '7e831a14-955b-47dc-9055-3f263b57e41d', NULL, NULL, '2026-01-09 09:42:27.572646+00'),
	('d345a0e0-906b-4371-873c-e2e864c27e60', '949695db-7393-4867-87a9-cf8fde6e647e', '12489aca-1a63-4703-8131-2ef8c8a8f19a', '7e831a14-955b-47dc-9055-3f263b57e41d', NULL, NULL, '2026-01-09 09:42:27.572646+00'),
	('17d59e23-6489-4fab-80db-ded0e8a853fb', '949695db-7393-4867-87a9-cf8fde6e647e', '8af0c1c9-14e6-4151-a6b5-33a7596d447c', '7e831a14-955b-47dc-9055-3f263b57e41d', NULL, NULL, '2026-01-09 09:42:27.572646+00'),
	('b5e6488a-342f-4a01-a361-57f4a3825ffe', '949695db-7393-4867-87a9-cf8fde6e647e', '0cfa526f-326f-40f3-83d8-b455748fb653', '844630ab-7125-4b0f-b5f1-1d7c1826fe67', 0, NULL, '2026-01-19 08:28:04.530996+00'),
	('183d0cdd-1fbe-4844-bd6c-f214e9cfc99f', '949695db-7393-4867-87a9-cf8fde6e647e', '9b368e22-17b9-4901-a5bb-e8d24c1cd417', '844630ab-7125-4b0f-b5f1-1d7c1826fe67', 0, NULL, '2026-01-19 08:28:04.530996+00'),
	('198a8ccd-9339-433a-8181-2037a8e5b195', '949695db-7393-4867-87a9-cf8fde6e647e', 'a5547993-93ed-4e3e-93bd-d741ed98d8f3', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', 0, NULL, '2026-01-19 08:28:04.530996+00'),
	('97557c13-db6c-47a3-8c1b-ff890b99624c', '949695db-7393-4867-87a9-cf8fde6e647e', 'b4ee1464-a318-4b60-bb8b-006ed705f0c1', '844630ab-7125-4b0f-b5f1-1d7c1826fe67', 0, NULL, '2026-01-19 08:28:04.530996+00'),
	('f7e26c1e-c6da-4ee7-9537-3275374148a6', '949695db-7393-4867-87a9-cf8fde6e647e', 'ee9051eb-6fa5-41b4-bf8e-21adbba14a23', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', 0, NULL, '2026-01-19 08:28:04.530996+00'),
	('97d1cc12-ad2c-4f2e-9d0b-453f1590dd51', '949695db-7393-4867-87a9-cf8fde6e647e', '1ec7db03-f7fa-47ad-b1c9-e1bdbe1db811', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', 500, NULL, '2026-02-20 11:35:38.308944+00'),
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
	('bc7bff6d-31be-49bb-a661-6f7ba608cb3d', 'b5e6488a-342f-4a01-a361-57f4a3825ffe', 'cf', 152.88, NULL, '2026-02-13 11:30:25.38233+00'),
	('d0be6e9b-068a-4daf-bef3-d1e60a5562d9', 'b5e6488a-342f-4a01-a361-57f4a3825ffe', 'ss', 157.47, NULL, '2026-02-13 11:30:25.38233+00'),
	('4a0ae9e6-28e4-43f0-b8eb-d9048e3ab399', 'b5e6488a-342f-4a01-a361-57f4a3825ffe', 'dbr', 165.11, NULL, '2026-02-13 11:30:25.38233+00'),
	('aa723b9a-6104-4349-952f-223c017237cf', 'b5e6488a-342f-4a01-a361-57f4a3825ffe', 'retailer', 171.23, NULL, '2026-02-13 11:30:25.38233+00'),
	('74821539-08a0-4d06-98ef-17e1e0f1a50f', '183d0cdd-1fbe-4844-bd6c-f214e9cfc99f', 'cf', 95.54, NULL, '2026-02-13 11:30:25.38233+00'),
	('0b32cff8-0647-4450-8c06-54ef23914ec4', '183d0cdd-1fbe-4844-bd6c-f214e9cfc99f', 'ss', 98.41, NULL, '2026-02-13 11:30:25.38233+00'),
	('aa405049-26aa-42b2-a1fd-fb8b68940aa9', '183d0cdd-1fbe-4844-bd6c-f214e9cfc99f', 'dbr', 103.18, NULL, '2026-02-13 11:30:25.38233+00'),
	('716b4a7b-3287-46cd-893c-547a7e8ca7fa', '183d0cdd-1fbe-4844-bd6c-f214e9cfc99f', 'retailer', 107.00, NULL, '2026-02-13 11:30:25.38233+00'),
	('df3f93e4-a2d7-4163-843d-87243bfcedf3', '198a8ccd-9339-433a-8181-2037a8e5b195', 'cf', 16.37, NULL, '2026-02-13 11:30:25.38233+00'),
	('c9acf59c-a622-490a-8ade-d44e00c0da00', '198a8ccd-9339-433a-8181-2037a8e5b195', 'ss', 16.86, NULL, '2026-02-13 11:30:25.38233+00'),
	('81bc766c-580d-4d9e-a20a-a6745f13428e', '198a8ccd-9339-433a-8181-2037a8e5b195', 'dbr', 17.68, NULL, '2026-02-13 11:30:25.38233+00'),
	('c2cb2c8e-12f7-43ae-8886-42f26d308e55', '198a8ccd-9339-433a-8181-2037a8e5b195', 'retailer', 18.33, NULL, '2026-02-13 11:30:25.38233+00'),
	('fe7c1e1a-61e0-4952-94e3-8eee7100fc22', '97557c13-db6c-47a3-8c1b-ff890b99624c', 'cf', 152.88, NULL, '2026-02-13 11:30:25.38233+00'),
	('190f8bc2-d52d-4ae4-be36-0ec261b3e350', '97557c13-db6c-47a3-8c1b-ff890b99624c', 'ss', 157.47, NULL, '2026-02-13 11:30:25.38233+00'),
	('61174e9c-061c-4702-9626-b5be842d8906', '97557c13-db6c-47a3-8c1b-ff890b99624c', 'dbr', 165.11, NULL, '2026-02-13 11:30:25.38233+00'),
	('de7ed91a-1f13-415b-8d55-b9b0fe9fdc8a', '97557c13-db6c-47a3-8c1b-ff890b99624c', 'retailer', 171.23, NULL, '2026-02-13 11:30:25.38233+00'),
	('9483f856-f9d5-4e4d-a9fc-485c762cf037', '0a916f5c-5e3a-496f-8921-88a1452e7129', 'cf', 43.68, NULL, '2026-02-13 11:30:25.38233+00'),
	('e9588d9d-3cdb-497b-ad09-dbe8e084d065', '0a916f5c-5e3a-496f-8921-88a1452e7129', 'ss', 44.99, NULL, '2026-02-13 11:30:25.38233+00'),
	('1dcd39dd-f969-4c21-9172-c7ebdbb90bd0', '0a916f5c-5e3a-496f-8921-88a1452e7129', 'dbr', 47.17, NULL, '2026-02-13 11:30:25.38233+00'),
	('38a13720-bd76-462f-b534-9fe7d9265ca6', '0a916f5c-5e3a-496f-8921-88a1452e7129', 'retailer', 48.92, NULL, '2026-02-13 11:30:25.38233+00'),
	('100f70af-2acb-45a6-92ce-c55424695986', 'f7e26c1e-c6da-4ee7-9537-3275374148a6', 'cf', 16.37, NULL, '2026-02-13 11:30:25.38233+00'),
	('0cbdf069-50e8-4b72-a5a4-7d3a8eb0cd73', 'f7e26c1e-c6da-4ee7-9537-3275374148a6', 'ss', 16.86, NULL, '2026-02-13 11:30:25.38233+00'),
	('d3249b6e-f459-4a39-b497-33a98dd289f3', 'f7e26c1e-c6da-4ee7-9537-3275374148a6', 'dbr', 17.68, NULL, '2026-02-13 11:30:25.38233+00'),
	('e1042889-76cc-4868-b68d-135c638a21c2', 'f7e26c1e-c6da-4ee7-9537-3275374148a6', 'retailer', 18.33, NULL, '2026-02-13 11:30:25.38233+00'),
	('915ddf61-c8e8-4607-8eed-7dda845cb70c', 'b706bf1c-3ac6-4517-839e-2133eeef6b95', 'cf', 35.48, NULL, '2026-02-13 11:30:25.38233+00'),
	('dad26cce-c33b-4cfa-a8ea-4031969aee46', 'b706bf1c-3ac6-4517-839e-2133eeef6b95', 'ss', 36.54, NULL, '2026-02-13 11:30:25.38233+00'),
	('7fded3c0-d7b9-4626-a49b-c33850459ad9', 'b706bf1c-3ac6-4517-839e-2133eeef6b95', 'dbr', 38.32, NULL, '2026-02-13 11:30:25.38233+00'),
	('298784c4-b4ce-4f36-9ed0-2ec2e9496360', 'b706bf1c-3ac6-4517-839e-2133eeef6b95', 'retailer', 39.74, NULL, '2026-02-13 11:30:25.38233+00'),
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
	('a0973698-c6df-468b-851d-aea96b60fec7', 'aae292ff-9c20-4a20-ad78-f9f34ceafa37', 'cf', 200, NULL, '2026-02-17 10:45:35.561775+00'),
	('5eb4ea97-3467-4228-8098-cd4323e2b6a8', 'aae292ff-9c20-4a20-ad78-f9f34ceafa37', 'ss', 220, NULL, '2026-02-17 10:45:35.561775+00'),
	('0976560a-68fd-498e-9576-e3bd15b9833a', 'aae292ff-9c20-4a20-ad78-f9f34ceafa37', 'dbr', 280, NULL, '2026-02-17 10:45:35.561775+00'),
	('5c0b4876-222f-4948-a24e-f5f10b2ccb03', 'aae292ff-9c20-4a20-ad78-f9f34ceafa37', 'retailer', 319, NULL, '2026-02-17 10:45:35.561775+00'),
	('515b3652-8cbe-4b52-9e83-cb04df1ab540', '208a4edc-782a-417a-8d62-6878d2c4347b', 'cf', 300, NULL, '2026-02-20 10:27:21.022564+00'),
	('ce4ce9a1-5d5c-4d96-a2c1-be7dca4b86a7', '208a4edc-782a-417a-8d62-6878d2c4347b', 'ss', 400, NULL, '2026-02-20 10:27:21.022564+00'),
	('1f901500-5571-475f-8e37-99fccdb24b1f', '208a4edc-782a-417a-8d62-6878d2c4347b', 'dbr', 500, NULL, '2026-02-20 10:27:21.022564+00'),
	('b62a144a-9874-45a2-8e67-8f3eeeb204b9', '208a4edc-782a-417a-8d62-6878d2c4347b', 'retailer', 600, NULL, '2026-02-20 10:27:21.022564+00'),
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
	('31407562-5fe4-41db-8875-e1f5c2ed3e73', '97d1cc12-ad2c-4f2e-9d0b-453f1590dd51', 'cf', 500, NULL, '2026-02-20 11:35:38.429362+00'),
	('49f81342-604b-41db-897f-379bc178a04b', '97d1cc12-ad2c-4f2e-9d0b-453f1590dd51', 'ss', 600, NULL, '2026-02-20 11:35:38.429362+00'),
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
	('108c5083-2bcc-444e-a2c4-eacf9ab03b63', '97d1cc12-ad2c-4f2e-9d0b-453f1590dd51', 'dbr', 700, NULL, '2026-02-20 11:35:38.429362+00'),
	('af80b958-5473-469f-afea-8e54a83ecca0', 'd345a0e0-906b-4371-873c-e2e864c27e60', 'cf', 68.61, NULL, '2026-01-09 09:48:55.125211+00'),
	('0ce5945b-c758-4798-9199-c114f9740a51', '97d1cc12-ad2c-4f2e-9d0b-453f1590dd51', 'retailer', 1000, NULL, '2026-02-20 11:35:38.429362+00'),
	('b2fd258f-f3bc-4bf1-b023-9e3886745b0c', 'd345a0e0-906b-4371-873c-e2e864c27e60', 'ss', 70.67, NULL, '2026-01-09 09:48:55.125211+00'),
	('d0683871-7067-4cc8-bd70-80f0e3c72f6b', 'd345a0e0-906b-4371-873c-e2e864c27e60', 'dbr', 74.2, NULL, '2026-01-09 09:48:55.125211+00'),
	('b04009fb-4f7c-4ef5-b797-1d4a5bf7af94', 'd345a0e0-906b-4371-873c-e2e864c27e60', 'retailer', 81.62, NULL, '2026-01-09 09:48:55.125211+00'),
	('e5379101-2970-4e6e-a148-0d8449f76448', 'aee33dda-2d89-46f7-b98a-aafe93818cbb', 'cf', 85.76, NULL, '2026-01-09 09:48:55.125211+00'),
	('1b674837-8fdf-4d3c-a15d-ce3a0ba4f8bf', 'aee33dda-2d89-46f7-b98a-aafe93818cbb', 'ss', 88.33, NULL, '2026-01-09 09:48:55.125211+00'),
	('917a2ec8-3e69-4186-a83b-7ba577e7340e', 'aee33dda-2d89-46f7-b98a-aafe93818cbb', 'dbr', 92.75, NULL, '2026-01-09 09:48:55.125211+00'),
	('f6e6d7b1-d044-4ea9-a74e-cb96f8626ef8', 'aee33dda-2d89-46f7-b98a-aafe93818cbb', 'retailer', 102.02, NULL, '2026-01-09 09:48:55.125211+00'),
	('d61ce10a-5f20-4165-8e8f-585261cea1f2', '498da4a3-19e2-48ae-9cb2-15c6d7838d5a', 'cf', 85.76, NULL, '2026-01-09 09:48:55.125211+00'),
	('172c26e3-c1cb-446f-80e2-b9f6ea51d723', '498da4a3-19e2-48ae-9cb2-15c6d7838d5a', 'ss', 88.33, NULL, '2026-01-09 09:48:55.125211+00'),
	('5f6bf2ba-bb4d-4f1e-abdb-c93cf832902d', '498da4a3-19e2-48ae-9cb2-15c6d7838d5a', 'dbr', 92.75, NULL, '2026-01-09 09:48:55.125211+00'),
	('f8ce75b2-5616-415a-8880-60df269ffead', '498da4a3-19e2-48ae-9cb2-15c6d7838d5a', 'retailer', 102.02, NULL, '2026-01-09 09:48:55.125211+00'),
	('5514f21e-6d93-4937-a482-2ab0fcf4fccd', 'de8df13d-6bc3-4a58-9da2-87e2f3e4d1cc', 'cf', 85.76, NULL, '2026-01-09 09:48:55.125211+00'),
	('0974f4ff-09fd-412f-8662-5a090221e3a3', 'de8df13d-6bc3-4a58-9da2-87e2f3e4d1cc', 'ss', 88.33, NULL, '2026-01-09 09:48:55.125211+00'),
	('500e15ab-6519-4011-8a86-58ef1d3ea0d7', 'de8df13d-6bc3-4a58-9da2-87e2f3e4d1cc', 'dbr', 92.75, NULL, '2026-01-09 09:48:55.125211+00'),
	('8e304c78-45b0-4172-84de-8e2eefcbaef1', 'de8df13d-6bc3-4a58-9da2-87e2f3e4d1cc', 'retailer', 102.02, NULL, '2026-01-09 09:48:55.125211+00'),
	('086bae7e-7495-4447-9475-49446961c166', '5de270ad-787d-4058-8fc4-496f3e431092', 'cf', 85.76, NULL, '2026-01-09 09:48:55.125211+00'),
	('35ac6881-e6f0-46b3-a7df-243af6a9dea8', '5de270ad-787d-4058-8fc4-496f3e431092', 'ss', 88.33, NULL, '2026-01-09 09:48:55.125211+00'),
	('e8bc4871-0610-48a5-9a2b-c7bfba596b17', '5de270ad-787d-4058-8fc4-496f3e431092', 'dbr', 92.75, NULL, '2026-01-09 09:48:55.125211+00'),
	('44a9f68e-b143-468c-a1ea-5fd3c7727502', '5de270ad-787d-4058-8fc4-496f3e431092', 'retailer', 102.02, NULL, '2026-01-09 09:48:55.125211+00'),
	('bca7bb29-1b47-4f7f-a035-1564926cd85b', '76c9cfd8-6c25-4a28-8f7e-a48df5c54d16', 'cf', 100, NULL, '2026-01-09 09:48:55.125211+00'),
	('41d2f0ab-0bb2-4980-ae5e-bd42df56487c', 'ce8716c2-a909-4a8e-93e8-80e6985d1c92', 'cf', 85.76, NULL, '2026-01-09 09:48:55.125211+00'),
	('0f2b659a-fd3b-4fe2-b9e0-1e61c1c7f213', '76c9cfd8-6c25-4a28-8f7e-a48df5c54d16', 'ss', 110, NULL, '2026-01-09 09:48:55.125211+00'),
	('ad8d8dd7-4f09-4741-93ec-cb13ea8efdc8', '76c9cfd8-6c25-4a28-8f7e-a48df5c54d16', 'dbr', 120, NULL, '2026-01-09 09:48:55.125211+00'),
	('ac0a0383-7856-41dd-93c7-74553bd5cf5d', 'ce8716c2-a909-4a8e-93e8-80e6985d1c92', 'ss', 88.33, NULL, '2026-01-09 09:48:55.125211+00'),
	('3e79b6d0-b146-458f-8021-2cebcaef1f5b', '76c9cfd8-6c25-4a28-8f7e-a48df5c54d16', 'retailer', 130, NULL, '2026-01-09 09:48:55.125211+00'),
	('c2908ac4-bf9c-4360-836b-c1694521be71', '071e8a16-fc93-4214-98b4-7a1a6fe9796f', 'cf', 4, NULL, '2026-02-28 07:43:34.375468+00'),
	('4296c63f-670a-42ee-b540-8522fb484d54', 'ce8716c2-a909-4a8e-93e8-80e6985d1c92', 'dbr', 92.75, NULL, '2026-01-09 09:48:55.125211+00'),
	('1799cdc5-57ba-4084-be3e-3f918f6d5b4a', '071e8a16-fc93-4214-98b4-7a1a6fe9796f', 'ss', 5, NULL, '2026-02-28 07:43:34.375468+00'),
	('9e0f43aa-7c0c-4527-b643-2471ca9a75c4', '071e8a16-fc93-4214-98b4-7a1a6fe9796f', 'dbr', 6, NULL, '2026-02-28 07:43:34.375468+00'),
	('c0297afb-1f4f-494f-a30d-2f2913b90e32', 'ce8716c2-a909-4a8e-93e8-80e6985d1c92', 'retailer', 102.02, NULL, '2026-01-09 09:48:55.125211+00'),
	('e43b94e8-6fa6-4f7d-8ad2-42ea25f7ba6e', '071e8a16-fc93-4214-98b4-7a1a6fe9796f', 'retailer', 7, NULL, '2026-02-28 07:43:34.375468+00'),
	('41eca164-af26-4347-a825-7f25f2547d28', '07f77c76-cae9-422b-b884-2596d8951e8f', 'cf', 85.76, NULL, '2026-01-09 09:48:55.125211+00'),
	('d08842c4-7222-40f0-9bc6-6218f2a25f19', '07f77c76-cae9-422b-b884-2596d8951e8f', 'ss', 88.33, NULL, '2026-01-09 09:48:55.125211+00'),
	('1362a5c0-1a5d-45b8-87ad-44a1dcd99cf2', '07f77c76-cae9-422b-b884-2596d8951e8f', 'dbr', 92.75, NULL, '2026-01-09 09:48:55.125211+00'),
	('98338875-6860-471d-95e2-dea6881a7476', '07f77c76-cae9-422b-b884-2596d8951e8f', 'retailer', 102.02, NULL, '2026-01-09 09:48:55.125211+00'),
	('20498995-fd90-42d2-af6d-330d1733c8c5', 'fc3cad0e-c971-4322-ae6b-b869d67fb11d', 'cf', 91.48, NULL, '2026-01-09 09:48:55.125211+00'),
	('030b287d-ce10-4f1d-955b-4418bdc5481b', 'fc3cad0e-c971-4322-ae6b-b869d67fb11d', 'ss', 94.22, NULL, '2026-01-09 09:48:55.125211+00'),
	('a2a480a4-3da7-43f0-809c-86e7f6e6df6d', 'fc3cad0e-c971-4322-ae6b-b869d67fb11d', 'dbr', 98.94, NULL, '2026-01-09 09:48:55.125211+00'),
	('ad6ce738-8ced-45e3-94c1-36c23a3e184a', 'fc3cad0e-c971-4322-ae6b-b869d67fb11d', 'retailer', 108.83, NULL, '2026-01-09 09:48:55.125211+00'),
	('db85fe76-e4bf-429b-9bdb-17930f61ad60', '590d8055-9a3e-4084-801e-9b467d708e06', 'cf', 91.48, NULL, '2026-01-09 09:48:55.125211+00'),
	('8194b697-7f3b-4d5b-a89d-84b8db5300a7', '590d8055-9a3e-4084-801e-9b467d708e06', 'ss', 94.22, NULL, '2026-01-09 09:48:55.125211+00'),
	('6c0ab4bc-4e69-4448-8c9b-7bf4098e4595', '590d8055-9a3e-4084-801e-9b467d708e06', 'dbr', 98.94, NULL, '2026-01-09 09:48:55.125211+00'),
	('9b2b05b0-36df-4dcf-8e79-26c1e1f92f1f', '590d8055-9a3e-4084-801e-9b467d708e06', 'retailer', 108.83, NULL, '2026-01-09 09:48:55.125211+00'),
	('e609df28-d36e-4847-b3b0-51de28d9f39f', 'dc2ca3ae-e214-46fb-b6f9-4cd646ec304e', 'cf', 102.92, NULL, '2026-01-09 09:48:55.125211+00'),
	('1c0c4b81-83e0-4521-bd57-9ccfdd8bd4a2', 'dc2ca3ae-e214-46fb-b6f9-4cd646ec304e', 'ss', 106.01, NULL, '2026-01-09 09:48:55.125211+00'),
	('107ca071-cec3-4284-968e-ba88bcf52ba7', 'dc2ca3ae-e214-46fb-b6f9-4cd646ec304e', 'dbr', 111.31, NULL, '2026-01-09 09:48:55.125211+00'),
	('269e4f9f-6bf0-458a-8827-2404e91d825a', 'dc2ca3ae-e214-46fb-b6f9-4cd646ec304e', 'retailer', 122.44, NULL, '2026-01-09 09:48:55.125211+00'),
	('63e17ad9-d007-48ec-9cc4-f85931e4f323', '0234ed00-c6a5-49f5-afaa-1112ec59d201', 'cf', 114.35, NULL, '2026-01-09 09:48:55.125211+00'),
	('9981d00e-d58a-4620-bb7b-db2d04561ce2', '0234ed00-c6a5-49f5-afaa-1112ec59d201', 'ss', 117.78, NULL, '2026-01-09 09:48:55.125211+00'),
	('39dc969a-643c-4f60-80ce-c6af080b0bfa', '0234ed00-c6a5-49f5-afaa-1112ec59d201', 'dbr', 123.67, NULL, '2026-01-09 09:48:55.125211+00'),
	('b3e387ca-fc8f-4740-b940-b25c0b3d5282', '0234ed00-c6a5-49f5-afaa-1112ec59d201', 'retailer', 136.04, NULL, '2026-01-09 09:48:55.125211+00'),
	('2088e214-6d95-42ab-80d3-f93b4b19e5ae', 'ec4931ef-8373-40a1-a5fe-50e8ab389e53', 'cf', 114.35, NULL, '2026-01-09 09:48:55.125211+00'),
	('404c3401-a32a-428d-a7f0-5622be67cb07', 'ec4931ef-8373-40a1-a5fe-50e8ab389e53', 'ss', 117.78, NULL, '2026-01-09 09:48:55.125211+00'),
	('ca03d08c-cad4-4156-9820-86a1f9e0b35b', 'ec4931ef-8373-40a1-a5fe-50e8ab389e53', 'dbr', 123.67, NULL, '2026-01-09 09:48:55.125211+00'),
	('34f48903-4b06-4b98-a413-f9b11d32ca54', 'ec4931ef-8373-40a1-a5fe-50e8ab389e53', 'retailer', 136.04, NULL, '2026-01-09 09:48:55.125211+00'),
	('65be2930-a0c1-4942-9d1a-4604c58a33cd', '17d59e23-6489-4fab-80db-ded0e8a853fb', 'cf', 142.94, NULL, '2026-01-09 09:48:55.125211+00'),
	('a45f1250-4b63-4b00-84e5-06d6b1d74d0f', '17d59e23-6489-4fab-80db-ded0e8a853fb', 'ss', 147.23, NULL, '2026-01-09 09:48:55.125211+00'),
	('048fae78-490e-44da-8dc1-a5b920f5075c', '17d59e23-6489-4fab-80db-ded0e8a853fb', 'dbr', 154.59, NULL, '2026-01-09 09:48:55.125211+00'),
	('22935da5-60bd-4d5c-b238-0846350c4697', '831fb35f-c626-456b-b3a6-0b695935afea', 'cf', 4.48, NULL, '2026-01-09 09:59:30.227745+00'),
	('bf38cd15-1476-4626-be8d-c34242df4b58', '831fb35f-c626-456b-b3a6-0b695935afea', 'ss', 4.75, NULL, '2026-01-09 09:59:30.227745+00'),
	('4285c99e-15c3-4bbf-9e2e-8899db287a39', '17d59e23-6489-4fab-80db-ded0e8a853fb', 'retailer', 170.05, NULL, '2026-01-09 09:48:55.125211+00'),
	('40c0b7c4-7752-4151-a9e6-fd9c30ad6b10', '831fb35f-c626-456b-b3a6-0b695935afea', 'dbr', 5.08, NULL, '2026-01-09 09:59:30.227745+00'),
	('ac824b10-c8f4-4d99-8403-0fec747c41e5', '831fb35f-c626-456b-b3a6-0b695935afea', 'retailer', 5.59, NULL, '2026-01-09 09:59:30.227745+00'),
	('b45715a3-8940-4f54-9e1e-51d3b93c8bb3', 'd88e0231-df3a-4f40-aaf4-4858203a6837', 'cf', 142.94, NULL, '2026-01-09 09:48:55.125211+00'),
	('73fbc6ba-cb40-4593-a031-9b62c0a34042', 'd88e0231-df3a-4f40-aaf4-4858203a6837', 'ss', 147.23, NULL, '2026-01-09 09:48:55.125211+00'),
	('9e4e66f6-3f15-4b68-82be-4ed99032d7cc', 'd88e0231-df3a-4f40-aaf4-4858203a6837', 'dbr', 154.59, NULL, '2026-01-09 09:48:55.125211+00'),
	('0e35c72c-255b-4a76-9456-bbfaaf57f978', 'd88e0231-df3a-4f40-aaf4-4858203a6837', 'retailer', 170.05, NULL, '2026-01-09 09:48:55.125211+00'),
	('b3a4f8a0-3af8-4d7b-853a-394c063caf83', '30195a86-4936-423d-a06a-a8a01088c987', 'cf', 14.67, NULL, '2026-01-09 10:10:27.967463+00'),
	('3567a7ea-0d31-4d99-a9d7-2854fbe56575', '30195a86-4936-423d-a06a-a8a01088c987', 'ss', 15.11, NULL, '2026-01-09 10:10:27.967463+00'),
	('3ceff1dc-9beb-4768-9bc2-86411c8337f8', '30195a86-4936-423d-a06a-a8a01088c987', 'dbr', 16.16, NULL, '2026-01-09 10:10:27.967463+00'),
	('64d1a8b4-33ae-4426-b25a-30ad45990200', '30195a86-4936-423d-a06a-a8a01088c987', 'retailer', 17.77, NULL, '2026-01-09 10:10:27.967463+00'),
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
	('c719f395-35a3-403f-b968-b552c9435407', '24901b00-cab2-4219-b8c3-befdfaeeaa59', '844630ab-7125-4b0f-b5f1-1d7c1826fe67', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', 10, '2026-02-28 07:43:34.469741+00', 10.0000),
	('f00d8574-4133-46a8-9a1f-a52d65907691', '24901b00-cab2-4219-b8c3-befdfaeeaa59', '0cdfcea9-1c35-446f-9487-621317d6f0c7', '844630ab-7125-4b0f-b5f1-1d7c1826fe67', 10, '2026-02-28 07:43:34.469741+00', 10.0000),
	('c50cdecd-762a-4fcf-8ceb-f7a6ed882e9c', '24901b00-cab2-4219-b8c3-befdfaeeaa59', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', '0cdfcea9-1c35-446f-9487-621317d6f0c7', 10, '2026-02-28 07:43:34.469741+00', 10.0000),
	('c0296240-7f19-4f95-9968-69208b789f52', '9f2a7e5c-51ee-4c64-88eb-de1f6efd2a9b', '0cdfcea9-1c35-446f-9487-621317d6f0c7', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', 1, '2026-02-20 10:27:21.126051+00', 1.0000),
	('20e43f4b-ba70-4c69-b04c-49a31d94305d', '9f2a7e5c-51ee-4c64-88eb-de1f6efd2a9b', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', '0cdfcea9-1c35-446f-9487-621317d6f0c7', 30, '2026-02-20 10:27:21.126051+00', 30.0000),
	('91642e42-636d-4621-8191-3691bb562471', 'c31aa63f-1318-41ea-b3b7-b6322328fceb', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', 1000, '2026-02-13 12:27:59.537315+00', 1000.0000),
	('dfb865c9-8fcd-4df5-a00e-41b2f09ba31a', 'bbedb0ba-b664-45d1-a810-bdb8f21986ec', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', 20, '2026-02-25 11:36:52.255732+00', 20.0000),
	('c65276e3-2ead-4a53-bd7e-1096866468e2', '9f2a7e5c-51ee-4c64-88eb-de1f6efd2a9b', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', 30, '2026-02-25 11:36:52.255732+00', 30.0000),
	('b7c1687b-adcb-4c40-af6a-e1c0d6f65cf2', '1ec7db03-f7fa-47ad-b1c9-e1bdbe1db811', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', 20, '2026-02-25 11:36:52.255732+00', 20.0000),
	('b7f248c5-387b-4d8e-86ce-610c1a69d40b', '0cfa526f-326f-40f3-83d8-b455748fb653', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', 72, '2026-02-28 05:10:16.113648+00', 72.0000),
	('dc9cd70c-bbb0-418d-8f50-aab055eac5d2', '4603d122-804b-4eae-916b-2846ea09ecb1', '41fd7812-9729-4a40-803b-61d53593d5c6', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', 150, '2026-02-06 10:17:49.625612+00', 220.0000),
	('4956bebb-8526-481a-a777-d33adccdd656', '3f47e9f2-4c92-4ae9-a365-e4b2cba6b291', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', '41fd7812-9729-4a40-803b-61d53593d5c6', 24, '2026-02-06 10:17:49.625612+00', 16.0000),
	('23fd99cd-c77a-4c2f-b242-eab39527f4a4', 'a6327399-dd9c-485a-b9b7-651644bb1d60', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', '41fd7812-9729-4a40-803b-61d53593d5c6', 24, '2026-02-06 10:17:49.625612+00', 16.0000),
	('cd26330d-86c6-43aa-9d0d-ea6d4ce56e4b', '3f47e9f2-4c92-4ae9-a365-e4b2cba6b291', '41fd7812-9729-4a40-803b-61d53593d5c6', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', 100, '2026-02-06 10:17:49.625612+00', 220.0000),
	('b76a0618-01d3-4a06-8a5c-6fe73ebabe3f', 'a6327399-dd9c-485a-b9b7-651644bb1d60', '41fd7812-9729-4a40-803b-61d53593d5c6', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', 100, '2026-02-06 10:17:49.625612+00', 220.0000),
	('2222c2a3-a8cc-41d3-8e8b-8d26c517bbeb', '9d988a1b-165e-4752-9ee4-9b8165ec9c6d', '41fd7812-9729-4a40-803b-61d53593d5c6', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', 100, '2026-02-06 10:17:49.625612+00', 220.0000),
	('1fc839e6-886b-4aa1-8a56-b9ffc5bd56a8', 'a58edab7-b51c-41ee-8b89-ab15b9d92d7b', '41fd7812-9729-4a40-803b-61d53593d5c6', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', 50, '2026-02-06 10:17:49.625612+00', 220.0000),
	('8da45e9a-ceff-47db-9467-267b018f4fde', 'a64da10d-c7f2-4c56-8d5c-c7ac93874af3', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', '41fd7812-9729-4a40-803b-61d53593d5c6', 12, '2026-02-06 10:17:49.625612+00', 16.0000),
	('265384fd-c8d7-4951-bb08-864c9e71c052', 'a64da10d-c7f2-4c56-8d5c-c7ac93874af3', '41fd7812-9729-4a40-803b-61d53593d5c6', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', 60, '2026-02-06 10:17:49.625612+00', 220.0000),
	('70e4f4e0-f543-4f5c-9c1c-e9c973e4950b', '87cbfcfa-e4ad-4835-bc6d-26e4b3ac0d50', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', '41fd7812-9729-4a40-803b-61d53593d5c6', 6, '2026-02-06 10:17:49.625612+00', 16.0000),
	('7a5ffdf6-5363-47d3-ab5d-e1bb2876145f', '87cbfcfa-e4ad-4835-bc6d-26e4b3ac0d50', '41fd7812-9729-4a40-803b-61d53593d5c6', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', 50, '2026-02-06 10:17:49.625612+00', 220.0000),
	('667742aa-f795-4db0-af50-4a4ea47a4c97', '6704d963-ee43-4223-be0d-319dfdd3e7f1', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', '41fd7812-9729-4a40-803b-61d53593d5c6', 8, '2026-02-06 10:17:49.625612+00', 16.0000),
	('f7b10099-d3d2-46d8-a8a8-8368fa312cb7', '6704d963-ee43-4223-be0d-319dfdd3e7f1', '41fd7812-9729-4a40-803b-61d53593d5c6', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', 50, '2026-02-06 10:17:49.625612+00', 220.0000),
	('ea8c9516-880e-4d9f-9271-9b952ffe311b', '136cbae5-835c-4207-8dbb-f1d90eca3ce2', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', '41fd7812-9729-4a40-803b-61d53593d5c6', 6, '2026-02-06 10:17:49.625612+00', 16.0000),
	('35f38574-8331-4a53-a24f-8afe6807b3a0', '136cbae5-835c-4207-8dbb-f1d90eca3ce2', '41fd7812-9729-4a40-803b-61d53593d5c6', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', 50, '2026-02-06 10:17:49.625612+00', 220.0000),
	('8d120e29-0224-4e01-8612-d41ca2f1273f', '7097e26c-64ba-44fb-a702-237d1d6bca0e', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', '41fd7812-9729-4a40-803b-61d53593d5c6', 20, '2026-02-06 10:17:49.625612+00', 16.0000),
	('ba3bd06e-62f9-4cb0-a22e-7063755340b0', '0bc8e766-f61a-44c2-85b3-18c335ba1c3d', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', '41fd7812-9729-4a40-803b-61d53593d5c6', 20, '2026-02-06 10:17:49.625612+00', 16.0000),
	('72caf8bf-de70-46e1-b9d4-1307ab821c4b', '7097e26c-64ba-44fb-a702-237d1d6bca0e', '41fd7812-9729-4a40-803b-61d53593d5c6', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', 200, '2026-02-06 10:17:49.625612+00', 220.0000),
	('5a448d40-c2db-4fdf-9ce0-b5140743f82a', '0bc8e766-f61a-44c2-85b3-18c335ba1c3d', '41fd7812-9729-4a40-803b-61d53593d5c6', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', 200, '2026-02-06 10:17:49.625612+00', 220.0000),
	('3c8eae97-e1d1-4127-a141-e23e6365efe3', 'f07768b9-194d-485c-92ee-d41e4437488f', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', '41fd7812-9729-4a40-803b-61d53593d5c6', 9, '2026-02-06 10:17:49.625612+00', 16.0000),
	('e4695193-f187-4b66-9c5f-01ed77a1e01f', 'f07768b9-194d-485c-92ee-d41e4437488f', '41fd7812-9729-4a40-803b-61d53593d5c6', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', 150, '2026-02-06 10:17:49.625612+00', 220.0000),
	('444392f1-7edd-4b8f-8d48-e3d96da05e7a', 'a22ded09-947e-42d9-a2aa-dd1b5dba399b', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', '41fd7812-9729-4a40-803b-61d53593d5c6', 30, '2026-02-06 10:17:49.625612+00', 16.0000),
	('00d0f1bd-7fb8-445d-bd5a-34392f42c925', 'a22ded09-947e-42d9-a2aa-dd1b5dba399b', '41fd7812-9729-4a40-803b-61d53593d5c6', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', 1, '2026-02-06 10:17:49.625612+00', 220.0000),
	('f6b1d6d0-7f97-4ed8-a057-b0513e84569d', 'b4ee1464-a318-4b60-bb8b-006ed705f0c1', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', '0cdfcea9-1c35-446f-9487-621317d6f0c7', 6, '2026-02-28 05:10:16.113648+00', 6.0000),
	('7c978912-d27d-4c83-8fdb-f4d146b6728b', 'b4ee1464-a318-4b60-bb8b-006ed705f0c1', '0cdfcea9-1c35-446f-9487-621317d6f0c7', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', 12, '2026-02-28 05:10:16.113648+00', 12.0000),
	('9bef70a5-bd6e-4541-86f2-d798a951b9c5', 'b4ee1464-a318-4b60-bb8b-006ed705f0c1', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', 72, '2026-02-28 05:10:16.113648+00', 72.0000),
	('6ab2bb9e-4a98-4c17-982d-b4250d69cc3e', '98720167-bb8b-4907-b855-2f8cfb1187bc', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', '0cdfcea9-1c35-446f-9487-621317d6f0c7', 6, '2026-02-28 05:10:16.113648+00', 6.0000),
	('4ce8cdc1-19ea-43a5-acd5-cf03b8716ef9', '98720167-bb8b-4907-b855-2f8cfb1187bc', '0cdfcea9-1c35-446f-9487-621317d6f0c7', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', 12, '2026-02-28 05:10:16.113648+00', 12.0000),
	('696a1f52-9f28-4ddc-b332-af0be04bd1a5', '98720167-bb8b-4907-b855-2f8cfb1187bc', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', 72, '2026-02-28 05:10:16.113648+00', 72.0000),
	('a2dc6281-bddb-40c4-9d01-678422503d78', 'f5d3980b-3326-48b8-8fb4-27f5addf6748', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', '0cdfcea9-1c35-446f-9487-621317d6f0c7', 6, '2026-02-28 05:10:16.113648+00', 6.0000),
	('938f0a87-67e9-4a27-9c13-2942fff31492', 'f5d3980b-3326-48b8-8fb4-27f5addf6748', '0cdfcea9-1c35-446f-9487-621317d6f0c7', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', 12, '2026-02-28 05:10:16.113648+00', 12.0000),
	('58db062b-84b0-49e4-a442-2df871b4e4bd', 'f5d3980b-3326-48b8-8fb4-27f5addf6748', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', 72, '2026-02-28 05:10:16.113648+00', 72.0000),
	('bd1aedc0-8265-474b-a378-becd20b5f134', 'ebe67a37-4163-4230-8693-30522adc8f7d', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', '0cdfcea9-1c35-446f-9487-621317d6f0c7', 40, '2026-02-06 10:17:49.625612+00', 40.0000),
	('6be7fabe-9ee2-4497-bfb2-f7fb15f12d70', 'ebe67a37-4163-4230-8693-30522adc8f7d', '0cdfcea9-1c35-446f-9487-621317d6f0c7', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', 12, '2026-02-06 10:17:49.625612+00', 12.0000),
	('468aa556-b1a6-4156-9b65-2a2c3ce35b88', '9d988a1b-165e-4752-9ee4-9b8165ec9c6d', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', '41fd7812-9729-4a40-803b-61d53593d5c6', 16, '2026-02-06 10:17:49.625612+00', 16.0000),
	('5a98a6c6-43e5-48e8-997f-8f4d85a0bc55', 'a58edab7-b51c-41ee-8b89-ab15b9d92d7b', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', '41fd7812-9729-4a40-803b-61d53593d5c6', 16, '2026-02-06 10:17:49.625612+00', 16.0000),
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
	('2d832dab-242f-4eed-acf9-f46200d349c1', 'c31aa63f-1318-41ea-b3b7-b6322328fceb', '844630ab-7125-4b0f-b5f1-1d7c1826fe67', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', 10, '2026-02-06 10:17:49.625612+00', 10.0000),
	('7138805e-2c0f-4136-bcfe-b1f33c53f367', 'c31aa63f-1318-41ea-b3b7-b6322328fceb', '0cdfcea9-1c35-446f-9487-621317d6f0c7', '844630ab-7125-4b0f-b5f1-1d7c1826fe67', 10, '2026-02-06 10:17:49.625612+00', 10.0000),
	('6e313e14-3d94-4dcc-a883-1198c51aec11', '12489aca-1a63-4703-8131-2ef8c8a8f19a', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', '0cdfcea9-1c35-446f-9487-621317d6f0c7', 6, '2026-02-28 05:10:16.113648+00', 6.0000),
	('e7420dd1-6244-4b25-894b-689d416ba217', '12489aca-1a63-4703-8131-2ef8c8a8f19a', '0cdfcea9-1c35-446f-9487-621317d6f0c7', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', 12, '2026-02-28 05:10:16.113648+00', 12.0000),
	('8d20179c-b7c6-4ec5-b866-ae9e473e529a', '12489aca-1a63-4703-8131-2ef8c8a8f19a', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', 72, '2026-02-28 05:10:16.113648+00', 72.0000),
	('2ff97612-b961-4116-a52f-0baec4044c9d', 'a05fc306-e699-42c8-835e-244fa203e018', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', '0cdfcea9-1c35-446f-9487-621317d6f0c7', 6, '2026-02-28 05:10:16.113648+00', 6.0000),
	('10595f2a-ac86-4e9d-a24c-3849a4ded752', 'a05fc306-e699-42c8-835e-244fa203e018', '0cdfcea9-1c35-446f-9487-621317d6f0c7', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', 12, '2026-02-28 05:10:16.113648+00', 12.0000),
	('9cdd759e-82a5-4eda-8525-18705df9aff9', 'a05fc306-e699-42c8-835e-244fa203e018', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', 72, '2026-02-28 05:10:16.113648+00', 72.0000),
	('57b2c9a3-3ca2-4bfb-b339-5f2799b63b2f', 'f14c8f39-9715-4327-82f9-81144f381873', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', '0cdfcea9-1c35-446f-9487-621317d6f0c7', 6, '2026-02-28 05:10:16.113648+00', 6.0000),
	('0b635961-f409-40a9-84a6-d1fddfc0f888', 'f14c8f39-9715-4327-82f9-81144f381873', '0cdfcea9-1c35-446f-9487-621317d6f0c7', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', 12, '2026-02-28 05:10:16.113648+00', 12.0000),
	('32124f45-0e67-4843-97cd-c360eddac4d8', 'f14c8f39-9715-4327-82f9-81144f381873', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', 72, '2026-02-28 05:10:16.113648+00', 72.0000),
	('a0060bef-1c6e-4dda-a5e9-fed29427b1c5', 'eda28db7-3427-4b7f-a6ea-6504213671bd', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', '0cdfcea9-1c35-446f-9487-621317d6f0c7', 6, '2026-02-28 05:10:16.113648+00', 6.0000),
	('582f4beb-a265-47ad-a85c-f796902f0ebf', 'eda28db7-3427-4b7f-a6ea-6504213671bd', '0cdfcea9-1c35-446f-9487-621317d6f0c7', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', 12, '2026-02-28 05:10:16.113648+00', 12.0000),
	('10ed2683-94f7-4b3f-9c47-e4a84afceaf5', 'eda28db7-3427-4b7f-a6ea-6504213671bd', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', 72, '2026-02-28 05:10:16.113648+00', 72.0000),
	('53bf030c-9c2b-4a70-95ca-8ebd0ef9d3df', 'bbedb0ba-b664-45d1-a810-bdb8f21986ec', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', '0cdfcea9-1c35-446f-9487-621317d6f0c7', 20, '2026-02-17 10:45:35.644896+00', 20.0000),
	('7da3de4c-eea7-4375-b59c-f34ad7bccc95', 'bbedb0ba-b664-45d1-a810-bdb8f21986ec', '0cdfcea9-1c35-446f-9487-621317d6f0c7', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', 1, '2026-02-17 10:45:35.644896+00', 1.0000),
	('a19b5582-2719-48f4-ae3f-8556f3af93a4', '02c5d509-4f84-4d50-921c-11e6422c76b1', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', '0cdfcea9-1c35-446f-9487-621317d6f0c7', 6, '2026-02-28 05:10:16.113648+00', 6.0000),
	('40f133a5-9604-4420-bf50-afbb447164dd', '02c5d509-4f84-4d50-921c-11e6422c76b1', '0cdfcea9-1c35-446f-9487-621317d6f0c7', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', 12, '2026-02-28 05:10:16.113648+00', 12.0000),
	('9263d12b-2c79-450f-af0e-b744e4271335', '7b1ef263-5d23-49cd-bee2-b1bcbd749520', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', '41fd7812-9729-4a40-803b-61d53593d5c6', 16, '2026-02-06 10:17:49.625612+00', 16.0000),
	('80f97648-fdab-4879-9126-3505f33bc388', '174bf9e7-b99f-4c69-b3d0-b57dbe9817de', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', '41fd7812-9729-4a40-803b-61d53593d5c6', 16, '2026-02-06 10:17:49.625612+00', 16.0000),
	('cd045ece-2b92-450a-8801-2ff0ae2105d5', 'd4552a21-983a-48b4-acb4-6322e652b721', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', '41fd7812-9729-4a40-803b-61d53593d5c6', 16, '2026-02-06 10:17:49.625612+00', 16.0000),
	('84d615c1-495f-4450-ad58-3255f2c96c8d', '4603d122-804b-4eae-916b-2846ea09ecb1', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', '41fd7812-9729-4a40-803b-61d53593d5c6', 16, '2026-02-06 10:17:49.625612+00', 16.0000),
	('0480f715-9ae4-46fe-aa31-11041b5325cf', '1ec7db03-f7fa-47ad-b1c9-e1bdbe1db811', '0cdfcea9-1c35-446f-9487-621317d6f0c7', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', 1, '2026-02-20 11:35:38.516075+00', 1.0000),
	('8b312dc1-ac9c-4f05-ba90-7fc8524c9c8c', '1ec7db03-f7fa-47ad-b1c9-e1bdbe1db811', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', '0cdfcea9-1c35-446f-9487-621317d6f0c7', 20, '2026-02-20 11:35:38.516075+00', 20.0000),
	('7093af5c-3765-48e6-a709-c6fd9119ae32', 'c31aa63f-1318-41ea-b3b7-b6322328fceb', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', '0cdfcea9-1c35-446f-9487-621317d6f0c7', 10, '2026-02-06 10:17:49.625612+00', 10.0000),
	('a1c17669-03d4-4243-a397-26b97383ebde', '02c5d509-4f84-4d50-921c-11e6422c76b1', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', 72, '2026-02-28 05:10:16.113648+00', 72.0000),
	('ef25808d-5b43-4fac-8527-02c932e5cdfd', 'cb302bdf-64c7-4716-8398-b7bcba532535', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', '0cdfcea9-1c35-446f-9487-621317d6f0c7', 6, '2026-02-28 05:10:16.113648+00', 6.0000),
	('cc13c679-198f-48a0-9d68-d0be3dbd4b09', 'cb302bdf-64c7-4716-8398-b7bcba532535', '0cdfcea9-1c35-446f-9487-621317d6f0c7', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', 12, '2026-02-28 05:10:16.113648+00', 12.0000),
	('2e8b947b-49a6-4db6-bb4c-44e14052c5ab', 'cb302bdf-64c7-4716-8398-b7bcba532535', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', 72, '2026-02-28 05:10:16.113648+00', 72.0000),
	('787274d0-85ee-4193-aed1-d7e0cf2e6a83', '3b5e83e3-ada0-4019-a041-af6cb12b9dcd', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', '0cdfcea9-1c35-446f-9487-621317d6f0c7', 6, '2026-02-28 05:10:16.113648+00', 6.0000),
	('07ff19bb-9ca4-412d-bee1-9023758d63e9', '3b5e83e3-ada0-4019-a041-af6cb12b9dcd', '0cdfcea9-1c35-446f-9487-621317d6f0c7', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', 12, '2026-02-28 05:10:16.113648+00', 12.0000),
	('77237acb-d4d0-4529-a117-6e5ecc89bef7', '7b1ef263-5d23-49cd-bee2-b1bcbd749520', '41fd7812-9729-4a40-803b-61d53593d5c6', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', 150, '2026-02-06 10:17:49.625612+00', 220.0000),
	('c82cf039-2e13-46b1-9b75-c89734691304', '174bf9e7-b99f-4c69-b3d0-b57dbe9817de', '41fd7812-9729-4a40-803b-61d53593d5c6', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', 150, '2026-02-06 10:17:49.625612+00', 220.0000),
	('b6a6c778-df93-46b4-8ade-bd97e7ea1a1e', 'd4552a21-983a-48b4-acb4-6322e652b721', '41fd7812-9729-4a40-803b-61d53593d5c6', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', 150, '2026-02-06 10:17:49.625612+00', 220.0000),
	('6522e767-2397-4dd6-9031-85f462b1a6f1', '3b5e83e3-ada0-4019-a041-af6cb12b9dcd', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', 72, '2026-02-28 05:10:16.113648+00', 72.0000),
	('a52ed5bc-c2ea-4cfb-a683-e579fcce01ab', 'cae19350-6971-44bc-b718-8a890155160c', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', '0cdfcea9-1c35-446f-9487-621317d6f0c7', 6, '2026-02-28 05:10:16.113648+00', 6.0000),
	('28115cb8-e118-46ed-9515-184fe8ec84cd', 'cae19350-6971-44bc-b718-8a890155160c', '0cdfcea9-1c35-446f-9487-621317d6f0c7', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', 12, '2026-02-28 05:10:16.113648+00', 12.0000),
	('4bad6f01-d92c-4f79-b230-06d31ef36a09', 'cae19350-6971-44bc-b718-8a890155160c', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', 72, '2026-02-28 05:10:16.113648+00', 72.0000),
	('cfe85397-ec87-4f5f-9d44-ac6572b7f2c5', '2a924222-16ab-477c-b504-53b1df64af86', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', '0cdfcea9-1c35-446f-9487-621317d6f0c7', 6, '2026-02-28 05:10:16.113648+00', 6.0000),
	('9e967184-ad4d-4aec-a304-6ce45002bf41', '2a924222-16ab-477c-b504-53b1df64af86', '0cdfcea9-1c35-446f-9487-621317d6f0c7', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', 12, '2026-02-28 05:10:16.113648+00', 12.0000),
	('25df167e-7b43-49a0-8aad-e60f89f7e278', '2a924222-16ab-477c-b504-53b1df64af86', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', 72, '2026-02-28 05:10:16.113648+00', 72.0000),
	('d7cb0f07-5651-4812-a839-f7dd5b763674', '25c82ebd-9edd-471b-8769-308663143aae', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', '0cdfcea9-1c35-446f-9487-621317d6f0c7', 6, '2026-02-28 05:10:16.113648+00', 6.0000),
	('ca121743-6480-4464-b2b2-c160de2b4296', '25c82ebd-9edd-471b-8769-308663143aae', '0cdfcea9-1c35-446f-9487-621317d6f0c7', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', 12, '2026-02-28 05:10:16.113648+00', 12.0000),
	('88108a8f-be36-401b-ba3f-1aaf902183b1', '25c82ebd-9edd-471b-8769-308663143aae', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', 72, '2026-02-28 05:10:16.113648+00', 72.0000),
	('68e69370-d8b8-46ba-b755-dd28aea4e67e', '1a033fcf-d0a8-48c4-997d-f163de07ce8c', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', '0cdfcea9-1c35-446f-9487-621317d6f0c7', 6, '2026-02-28 05:10:16.113648+00', 6.0000),
	('1bfef6a5-97f3-4f9c-aa92-e1489ed39f25', '1a033fcf-d0a8-48c4-997d-f163de07ce8c', '0cdfcea9-1c35-446f-9487-621317d6f0c7', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', 12, '2026-02-28 05:10:16.113648+00', 12.0000),
	('eb4c1431-66a8-4daf-b950-00f650a59d5f', '1a033fcf-d0a8-48c4-997d-f163de07ce8c', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', 72, '2026-02-28 05:10:16.113648+00', 72.0000),
	('cbfd8718-5e08-4f40-828f-9c6d4733b364', 'fb91a849-c7b1-4d47-9c51-b51e7b6f982f', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', '0cdfcea9-1c35-446f-9487-621317d6f0c7', 6, '2026-02-28 05:10:16.113648+00', 6.0000),
	('9f1361ac-791d-4d32-9ab3-452161f76c0f', 'fb91a849-c7b1-4d47-9c51-b51e7b6f982f', '0cdfcea9-1c35-446f-9487-621317d6f0c7', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', 12, '2026-02-28 05:10:16.113648+00', 12.0000),
	('ddeb9443-d122-4578-806c-60e67cebe9c4', 'fb91a849-c7b1-4d47-9c51-b51e7b6f982f', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', 72, '2026-02-28 05:10:16.113648+00', 72.0000),
	('3aeffaa8-4775-4858-bde9-15371b14490e', 'a5547993-93ed-4e3e-93bd-d741ed98d8f3', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', '0cdfcea9-1c35-446f-9487-621317d6f0c7', 6, '2026-02-28 05:10:16.113648+00', 6.0000),
	('403fc3e6-6d23-48e7-a917-f262980c7598', 'a5547993-93ed-4e3e-93bd-d741ed98d8f3', '0cdfcea9-1c35-446f-9487-621317d6f0c7', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', 12, '2026-02-28 05:10:16.113648+00', 12.0000),
	('445471b6-e129-41f9-8da4-667e66a63a29', 'a5547993-93ed-4e3e-93bd-d741ed98d8f3', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', 72, '2026-02-28 05:10:16.113648+00', 72.0000),
	('a52b61af-154d-4f96-8ec8-0af1ce9c58b6', 'ee9051eb-6fa5-41b4-bf8e-21adbba14a23', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', '0cdfcea9-1c35-446f-9487-621317d6f0c7', 6, '2026-02-28 05:10:16.113648+00', 6.0000),
	('2ebb67fd-e02d-4403-a194-550e9059ce18', 'ee9051eb-6fa5-41b4-bf8e-21adbba14a23', '0cdfcea9-1c35-446f-9487-621317d6f0c7', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', 12, '2026-02-28 05:10:16.113648+00', 12.0000),
	('6fb3e711-b3e3-45d3-bddc-8b30d32418bb', 'ee9051eb-6fa5-41b4-bf8e-21adbba14a23', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', 72, '2026-02-28 05:10:16.113648+00', 72.0000),
	('552ddf6b-28b4-4e82-9e4a-5abd0e21f025', 'd15e29d5-5f71-4303-9ca7-f897bce25004', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', '0cdfcea9-1c35-446f-9487-621317d6f0c7', 6, '2026-02-28 05:10:16.113648+00', 6.0000),
	('90a84472-5adb-4afe-bf57-a71c41b8acc8', 'd15e29d5-5f71-4303-9ca7-f897bce25004', '0cdfcea9-1c35-446f-9487-621317d6f0c7', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', 12, '2026-02-28 05:10:16.113648+00', 12.0000),
	('80ac5c42-2e0f-4c31-a364-8995cea924d6', 'd15e29d5-5f71-4303-9ca7-f897bce25004', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', 72, '2026-02-28 05:10:16.113648+00', 72.0000),
	('5f0ff56a-0e8f-4bba-becc-2866ba0ed049', '8af0c1c9-14e6-4151-a6b5-33a7596d447c', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', '0cdfcea9-1c35-446f-9487-621317d6f0c7', 6, '2026-02-28 05:10:16.113648+00', 6.0000),
	('f2e175bc-0a35-4ca7-af72-d0e1cbdecc50', '8af0c1c9-14e6-4151-a6b5-33a7596d447c', '0cdfcea9-1c35-446f-9487-621317d6f0c7', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', 12, '2026-02-28 05:10:16.113648+00', 12.0000),
	('8f3b32aa-2353-4469-9a93-a70dd7556bcf', '8af0c1c9-14e6-4151-a6b5-33a7596d447c', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', 72, '2026-02-28 05:10:16.113648+00', 72.0000),
	('c1912aee-23e8-4374-8d27-b0c3764a09fc', 'e4bce538-dd19-4a8c-aff0-922f891c7fea', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', '0cdfcea9-1c35-446f-9487-621317d6f0c7', 6, '2026-02-28 05:10:16.113648+00', 6.0000),
	('118b18a5-0372-4b36-a6a1-49107c25372e', 'e4bce538-dd19-4a8c-aff0-922f891c7fea', '0cdfcea9-1c35-446f-9487-621317d6f0c7', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', 12, '2026-02-28 05:10:16.113648+00', 12.0000),
	('cc9749f7-92c9-4a51-a5f7-8a51b122306b', 'e4bce538-dd19-4a8c-aff0-922f891c7fea', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', 72, '2026-02-28 05:10:16.113648+00', 72.0000),
	('c2a2330c-c411-4fd1-b13e-2882c2e29527', '9b368e22-17b9-4901-a5bb-e8d24c1cd417', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', '0cdfcea9-1c35-446f-9487-621317d6f0c7', 6, '2026-02-28 05:10:16.113648+00', 6.0000),
	('67462953-1296-4086-a5e9-54784513fc81', '9b368e22-17b9-4901-a5bb-e8d24c1cd417', '0cdfcea9-1c35-446f-9487-621317d6f0c7', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', 12, '2026-02-28 05:10:16.113648+00', 12.0000),
	('5a76419a-8886-4b74-a509-f6caa792becb', '9b368e22-17b9-4901-a5bb-e8d24c1cd417', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', 72, '2026-02-28 05:10:16.113648+00', 72.0000),
	('a535bd6e-d090-4f93-a006-e246194cf894', '0cfa526f-326f-40f3-83d8-b455748fb653', '513b5067-8da9-45ef-85fa-b9aa5653ae0f', '0cdfcea9-1c35-446f-9487-621317d6f0c7', 6, '2026-02-28 05:10:16.113648+00', 6.0000),
	('febcf37a-782b-48db-a387-094991289c57', '0cfa526f-326f-40f3-83d8-b455748fb653', '0cdfcea9-1c35-446f-9487-621317d6f0c7', '63e625f8-3029-4181-b1db-7e2ba9e5cf8f', 12, '2026-02-28 05:10:16.113648+00', 12.0000);


--
-- Data for Name: rate_limits; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- Data for Name: sales; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- Data for Name: buckets; Type: TABLE DATA; Schema: storage; Owner: supabase_storage_admin
--

INSERT INTO "storage"."buckets" ("id", "name", "owner", "created_at", "updated_at", "public", "avif_autodetection", "file_size_limit", "allowed_mime_types", "owner_id", "type") VALUES
	('carts', 'carts', NULL, '2026-02-26 07:50:12.317563+00', '2026-02-26 07:50:12.317563+00', false, false, NULL, NULL, NULL, 'STANDARD');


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

SELECT pg_catalog.setval('"auth"."refresh_tokens_id_seq"', 650, true);


--
-- Name: activities_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('"public"."activities_id_seq"', 1, true);


--
-- Name: invoice_number_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('"public"."invoice_number_seq"', 4, true);


--
-- Name: order_number_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('"public"."order_number_seq"', 5, true);


--
-- Name: receipt_no_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('"public"."receipt_no_seq"', 61, true);


--
-- Name: sales_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('"public"."sales_id_seq"', 1, false);


--
-- PostgreSQL database dump complete
--

\unrestrict b1Qdo2VK7dDanKanwlI9jEn51CM05kyr2RMkaUKtsY3J3gafgIMnq1WzdvIrKmS

RESET ALL;
