# EAH — SQL Repository Inventory and Schema Baseline Status

**Inventory date:** 21 December 2026  
**Inventory commit:** `0dce3e02fb4ba24c5ea1a29318347dafe7b8c53d`  
**Method:** complete recursive Git tree query (`truncated=false`); all tracked `.sql` paths counted and classified by repository path. Files were inspected read-only; no SQL was executed.

## QA catalog and extension parity follow-up — 23 December 2026

A read-only comparison of the isolated QA project and Production found that QA's `postgres` default ACL for future tables in `public` grants all eight table privileges to `anon` and `authenticated`; Production's corresponding default grants those browser roles only `MAINTAIN`, `TRUNCATE` and `TRIGGER`. QA therefore has a wider future-table default before any EAH relations exist there.

Both projects also have the Supabase-managed `supabase_admin` default ACL. Supabase's current documentation says that this internal role's default privileges cannot be changed by `postgres`; the grants apply only to objects that role owns. The ownership audit found no public relations or public functions owned by `supabase_admin` in either project. Keep extensions/managed objects outside `public` and retain a catalog regression check for public ownership.

QA does not currently have `pgtap` or `fuzzystrmatch`; Production has both. `supabase_vault` is 0.3.2 on QA and 0.3.1 on Production. This is inventory evidence only; no extension was installed, removed or upgraded. No database changes were made.

The SQL inventory and schema-baseline conclusions below remain current as of their named commit: the repository does not yet contain a canonical clean-install migration chain, and the curated security migrations are not a bootstrap baseline.

## 1. Verified inventory

| Classification | Files | Meaning |
|---|---:|---|
| Migration-path files | **142** | 112 historical SQL files under `docs/migrations/` plus 30 timestamped application migrations under `web/supabase/migrations/` |
| SQL regression tests | **35** | Files under `web/supabase/tests/`; tests, not migrations |
| Retired QA scripts | **5** | Files under `docs/qa/`; fail-closed |
| Retired rollback scripts | **5** | Files under `docs/rollback/`; fail-closed |
| Retired seed/cleanup scripts | **9** | Files under `docs/seeds/`; fail-closed |
| **Total tracked SQL files** | **196** | Complete tracked `.sql` inventory; not proof of migration application state |

The previous inventory of 141 migration-path files / 34 tests is superseded. This snapshot records 196 SQL files in total, including the additional historical/test files. It does not mean 196 migrations exist or need to run.

## Post-snapshot safety update — 21 December 2026

After the inventory snapshot commit above, `docs/migrations/2026-09-25-normalize-profiles.sql` was retired as a one-off historical data operation. It previously normalized existing profile phone values and inserted a role for a fixed test account. Its current `main` version is an exception-only stub; its original content remains in Git history. The path is already included within the snapshot's 112 `docs/migrations/` files, so the 196-file inventory total is unchanged. The snapshot Git blob ID records the original file content at the stated inventory commit.

The 19 ancillary QA/rollback/seed files plus this one historical migration now form **20 retired SQL stubs**. All 20 have a syntactically complete PL/pgSQL block ending in `END;` before the dollar-quote delimiter and raise an explicit exception. The regression update protects eight targeted paths: two launch checks, five security downgrade files, and the fixed-test-role one-off migration. None of these stubs was executed against any database.

## 2. Path does not prove migration status

- `docs/migrations/` is historical SQL. Its 112 files are not one automatically ordered Supabase CLI migration chain; some are one-off changes, some have been selectively consumed by CI/runbooks, and their exact application history is not fully reconciled.
- `web/supabase/migrations/` contains 30 timestamped application migration files. Their presence in Git does not prove they are recorded/applied to Production or QA.
- `web/supabase/tests/` contains 35 test files. They are not schema-bootstrap migrations.
- The 19 ancillary files under `docs/qa/`, `docs/rollback/` and `docs/seeds/` were checked individually. All are explicit exception-only stubs; after stripping comments and quoted literals, no executable DDL/DML/GRANT/REVOKE statements remain. Do not restore them from Git history or execute them.
- The current Quality Gate has an explicit curated list of **46** migration/patch files. It assumes an existing application schema and is a hardening sequence, not a clean-install bootstrap.
- `docs/qa/README.md` contains a separate 11-step security/fixture-boundary sequence. It is not a full schema bootstrap.
- `web/supabase/config.toml` contains the project id and PostgreSQL major version; it does not define a reconciled schema baseline or map the two historical paths into one canonical migration chain.

## 3. Applied-state evidence

- Production migration ledger was last verified at **104 recorded migrations**, latest `20261211110948`.
- `20261211092523_business_owner_link_disable_legacy_auto_trial.sql` is documented as separately owner-approved and applied on 11 December 2026.
- Nine later timestamped source migrations are present in Git but are not recorded as applied in the Production ledger. Their application state must not be inferred from filenames or CI membership.
- PR #72 contains four additional staged migrations on a separate unmerged branch; they are not part of current `main` and have not been applied to a live database.
- Dedicated QA project `eah-qa` (`qtuiklyvlboazwcgyvoz`) has an empty application schema, no migration ledger and no applied application migrations.

## 4. Why there is no canonical clean-install baseline

No single verified manifest currently defines how to recreate the EAH application schema from an empty Supabase project. The repository is split across historical and timestamped paths, and their dependencies, order, overlap, one-off status and target-application evidence have not been fully reconciled. The curated 46-file CI sequence and 11-step QA security runbook cannot substitute for that baseline.

**Do not** apply all 142 migration-path files alphabetically, run the CI patch list as the first bootstrap, run `supabase db push` against Production, or infer applied status from Git. Do not move, rename or rewrite historical migrations to make the numbers appear contiguous.

## 5. Required reconciliation record

For each of the 142 migration-path files, record:

1. Path and Git blob ID from this inventory (or a refreshed inventory after the source tree changes).
2. Class: initial schema, structural migration, policy/grant migration, data migration, one-off/historical operation, or superseded entry.
3. Required predecessor objects/migrations and explicit execution order.
4. Target history evidence: in Git, applied to a named project, and verified by tests are three separate states.
5. Data/extension/Auth/Storage side effects and a forward-repair/recovery strategy.
6. Related read-only catalog or pgTAP coverage and whether it has actually run on that target.

## 6. Safe next sequence

1. Obtain a private, QA-specific backup with manifest/checksum and prove its restore path before DDL.
2. Export a read-only QA catalog/schema snapshot and verify target project identity.
3. Reconcile migration lineage and create a reviewed canonical clean-install plan from trustworthy source history.
4. Test that plan only on isolated QA after explicit approval for the exact DDL run.
5. Run catalog, RLS and pgTAP checks under intended role/JWT contexts. Record PASS only after the database job actually runs.
6. Keep Production untouched until a separate production migration/recovery plan is approved.

No Auth users, activities, offers, orders, reviews, fixture rows or uploads are required to classify the SQL inventory.

## 7. Full path manifest

Git blob IDs below identify exact file contents in the inventory commit; they are Git object IDs, not SHA-256 checksums.

### Migration-path files — 142

| Path | Bytes | Git blob |
|---|---:|---|
| `docs/migrations/2026-09-25-normalize-profiles.sql` | 1014 | `4faafce64d145f89a79b67eb3705b36d8820fc42` |
| `docs/migrations/2026-09-27-add-business-counts.sql` | 3607 | `cfd6b16c3c13530fd8701bafadee6e3c1b2f12c5` |
| `docs/migrations/2026-09-27-engagement-events.sql` | 1934 | `c7db7eb084d29c0602846a9f6edd3039c20b9c3e` |
| `docs/migrations/2026-09-30-security-hardening.sql` | 6043 | `48e838fb18777898f5e50bdef35e8e717d6ef18a` |
| `docs/migrations/2026-09-30-trust-foundation.sql` | 6863 | `5c56e5fa29f417e53eefa1c98e20cdb24f755063` |
| `docs/migrations/2026-10-01-find-by-phone.sql` | 1647 | `1ea5f7512bb8a9c528a4a0144fe9578784fe30cf` |
| `docs/migrations/2026-10-01-impact-computation.sql` | 3842 | `2adc7d780680ae4deab1b6e2dfb066dfef1a1060` |
| `docs/migrations/2026-10-04-advertisements.sql` | 4031 | `609abd39c7e44b6501f92d23729b5ac44d6444f2` |
| `docs/migrations/2026-10-04-announcements.sql` | 2459 | `fbec4a683094ea25719df6e19217b4e49bc51161` |
| `docs/migrations/2026-10-04-app-settings-and-locations-grant.sql` | 3386 | `2e74667a249bcea9a613a56e81b5350f00c0b1a0` |
| `docs/migrations/2026-10-05-business-rejection.sql` | 911 | `ec357965965aa652703c8c42aaf4caeb6462f1e4` |
| `docs/migrations/2026-10-06-badge-system.sql` | 5949 | `1d0816231d9212941164146b70db47d3db4508ce` |
| `docs/migrations/2026-10-06-fraud-audit.sql` | 1337 | `c6efe9b6809a8b43e521b23dfe1f3491ec298b5a` |
| `docs/migrations/2026-10-06-handle-new-user-ip.sql` | 3072 | `dbf5db54ad76d814c7ac642b6d2f87e62389178e` |
| `docs/migrations/2026-10-06-multi-account-detection.sql` | 3270 | `db27ec41d14060ded2166913e323ddcf96c8e861` |
| `docs/migrations/2026-10-06-referral-code-auto.sql` | 1320 | `bb1981a0823c295defe3779d8184b51e32748130` |
| `docs/migrations/2026-10-06-referral-system.sql` | 5301 | `70b4e99b59c0fc564a2b372c0471da220a9972bb` |
| `docs/migrations/2026-10-06-review-moderation-fields.sql` | 835 | `62ece4df8b52012353f9172bf25486cc4efa63f8` |
| `docs/migrations/2026-10-06-system-errors.sql` | 1643 | `aa9e0653adf493d67b1ab07eee40d3cdce920cd3` |
| `docs/migrations/2026-10-06-trust-audit.sql` | 2662 | `337c9258811a6cf89b278d8fb0474885273fc82f` |
| `docs/migrations/2026-10-06-trust-v2-part2.sql` | 8459 | `f0ae3a46086e0f5420b42b6b0abec67099a695df` |
| `docs/migrations/2026-10-06-trust-v2.sql` | 9498 | `c75c787bfca12dda1599c829a32f80d1e70fffeb` |
| `docs/migrations/2026-10-06-wanted-level-triggers.sql` | 4592 | `8529d9e3b4946091da0c366d29d073c67b4fb508` |
| `docs/migrations/2026-10-07-comment-thread-follows.sql` | 1530 | `e4f6cb43933cc98be6a5e2313c4f3b06e21c6f0e` |
| `docs/migrations/2026-10-07-comments.sql` | 5398 | `dd6475301aed0fbfc1e1556acff54627855e7a96` |
| `docs/migrations/2026-10-07-review-dimensions.sql` | 3737 | `4092adceda38dd99b3b51cef3f2a9ecd7f3123b1` |
| `docs/migrations/2026-10-08-security-hardening.sql` | 2292 | `22c5937f75efa26077ad9b373a155b4839fcfc41` |
| `docs/migrations/2026-10-19-contact-method-label.sql` | 1801 | `3a663e1cb510a4b28363953bb418782014769330` |
| `docs/migrations/2026-10-19-custom-business-type.sql` | 2533 | `3a98249bf568fa1debd8f6176ffa781386aeece4` |
| `docs/migrations/2026-10-19-fix-auth-grants.sql` | 2483 | `826b96489e6bea283f56ba177360bab78a5013b4` |
| `docs/migrations/2026-10-20-business-enhancements.sql` | 3868 | `1a1eb3bcfbf064c48dd9193fc66d990532ecc632` |
| `docs/migrations/2026-10-20-db04-05-security.sql` | 10312 | `59d21e945f04918636ae3ab43af62a42d518271f` |
| `docs/migrations/2026-10-20-fix-contact-types.sql` | 1381 | `1bb1ab7ef75d5e455773fff6654c6be367aed002` |
| `docs/migrations/2026-10-20-fix-multi-account-grant.sql` | 1328 | `bbb180718345d29de86fbc4a57a531ad8821a7ad` |
| `docs/migrations/2026-10-20-offers-admin-policy.sql` | 1032 | `a429617c2548b920ed2a06cdc79a69cf4831b73c` |
| `docs/migrations/2026-10-20-restore-table-grants.sql` | 2548 | `9ef2e508a05dca3a684111a2b1e344b189a0ff22` |
| `docs/migrations/2026-10-20-restrict-phone-lookup-rpcs.sql` | 1388 | `58d2fd18d3589aa569dde0cb5401c0cec4988aba` |
| `docs/migrations/2026-10-20-revoke-anon-sensitive-rpcs.sql` | 2712 | `568704b2e612c3fdc6faa9fc09d9081e35fe3bf3` |
| `docs/migrations/2026-10-20-revoke-internal-functions.sql` | 2147 | `bbb64f4fc2cd037fd5572d2a30f5ea26452aa7b3` |
| `docs/migrations/2026-10-21-public-business-read-policies.sql` | 1094 | `bd0ed1d1ec0bc1c9ce0889c0c74d4c7631a5ca21` |
| `docs/migrations/2026-10-21-z-fix-public-location-policy.sql` | 1076 | `b067732accea9a85965ea9794b8d949c312d64ef` |
| `docs/migrations/2026-10-22-remove-supermarket-type.sql` | 530 | `d6441eb690072a53fb7a4182d42831bef0ceb6ed` |
| `docs/migrations/2026-10-23-business-rating-trigger.sql` | 1753 | `633eda92f9cea2c77bb7e61bc374a1cc4a1755ca` |
| `docs/migrations/2026-10-23-drop-empty-tables.sql` | 2372 | `ccadb7254f2667f349ba971578c72348fc4819f0` |
| `docs/migrations/2026-10-23-orders-rls-read.sql` | 1308 | `7b8cf38751f3e66c1f7bc2cdb4d79de02f7b0e9e` |
| `docs/migrations/2026-10-23-orders-v2-recovery.sql` | 10303 | `1b717c5751c2555454aa147d5fb6df4b0b64298c` |
| `docs/migrations/2026-10-23-profiles-phone.sql` | 889 | `36b970b4026404615ada241559e74e2227f8b527` |
| `docs/migrations/2026-10-26-add-logo-url.sql` | 985 | `7b985871ef7fd3cf5caebf6716af0e5a3c1beaac` |
| `docs/migrations/2026-10-26-add-verified.sql` | 1046 | `78ff1c239c9d5c8340495e439dd02a7a2ba8b126` |
| `docs/migrations/2026-10-28-verified-transaction-reviews.sql` | 20471 | `d44bbed1741253eea08513446735abf7c880ee3a` |
| `docs/migrations/2026-10-29-admin-dashboard-rls-alignment.sql` | 6901 | `c6ba9cbf4eb7a93ba4fc5b6a2cf84db309c9fe97` |
| `docs/migrations/2026-10-29-allow-expired-order-status.sql` | 641 | `0608e2fba438f73851a0c0d9d0ae98fd1e78d7ed` |
| `docs/migrations/2026-10-29-app-settings-service-role.sql` | 1067 | `450fe86df661e0125786c1043d22f432435434d2` |
| `docs/migrations/2026-10-29-business-admin-access-policy.sql` | 1537 | `d0f171b664dea54eb3c46ec86b5f29560b915962` |
| `docs/migrations/2026-10-29-business-media-image-sync.sql` | 3281 | `2c67c7fd0f7d24b8649e505630c4029db418d994` |
| `docs/migrations/2026-10-29-business-public-select-hardening.sql` | 2282 | `69b8d944caa4ed1be3689e7bae6abd0970824f35` |
| `docs/migrations/2026-10-29-contact-privacy-hardening.sql` | 2460 | `96a16f2ae07a3e3231b0f42e9c004cdbe7bb203f` |
| `docs/migrations/2026-10-29-foreign-key-indexes.sql` | 2237 | `15095a266a01861295b0eb5a999c8e0aaa68f21b` |
| `docs/migrations/2026-10-29-legacy-ads-rls-hardening.sql` | 2380 | `719d4b2a1d01888e0d908a4071b42f11e4003dd3` |
| `docs/migrations/2026-10-29-prelaunch-access-control.sql` | 12849 | `ed76e2b764cb422c16646dae3ae66397e7e3e543` |
| `docs/migrations/2026-10-29-public-rating-source-and-rpc-hardening.sql` | 1365 | `9d6dfb44fcc0c41f5d54fe1a56a8a53f908305e8` |
| `docs/migrations/2026-10-29-restore-rls-helper-execute.sql` | 1250 | `803801b2031164e3b033b6a3ac06fe00adf78494` |
| `docs/migrations/2026-10-29-restrict-app-settings-service-role-no-delete.sql` | 919 | `acf8e29ed88cd918a00ae023097004c06c99da13` |
| `docs/migrations/2026-10-29-review-dimensions-integrity.sql` | 3216 | `e20d5662fca2de0289cf2df378515a802e3cf76c` |
| `docs/migrations/2026-10-29-single-super-admin-index.sql` | 680 | `89a88a5e621ea70a0e8c725a2b663b4cd22615d5` |
| `docs/migrations/2026-10-29-site-settings-defaults.sql` | 996 | `095efeba3aa2352a8fc3cdb619c18ebdc2a8cad5` |
| `docs/migrations/2026-10-29-super-admin-only.sql` | 3457 | `6b9fe9c62ba0c1697206549bb8ec0ad3e1cb20e6` |
| `docs/migrations/2026-10-29-verified-public-rating-aggregate.sql` | 2180 | `4e6667cde97c326dc5f1dfe817bf0baed400927c` |
| `docs/migrations/2026-10-30-business-branch-primary-unique.sql` | 605 | `43eb4aa09f483529b622371a82f5fd86ed899f80` |
| `docs/migrations/2026-10-30-comment-parent-integrity.sql` | 6585 | `57a95ea9a6f40c4ff59a948c9b60d09b742e87bd` |
| `docs/migrations/2026-10-30-registered-interaction-auth-expansion.sql` | 1743 | `d4a888d4c0113d9badf516b2a07d30cd3936af5b` |
| `docs/migrations/2026-10-30-registered-interaction-auth.sql` | 3749 | `3095a5116ddb77633c4ee2c7d84645c5adcb6073` |
| `docs/migrations/2026-11-01-business-owner-single-activity.sql` | 480 | `d3b74f39ab6149a5b52e06455570cda7ac441a53` |
| `docs/migrations/2026-11-01-contact-reveals-super-admin-only.sql` | 1085 | `8fe99cb7e9f56fa132d1cf3a398a1dbf0f9f2f80` |
| `docs/migrations/2026-11-02-admin-owner-rpc-server-only.sql` | 734 | `fc6de45d6fa3ac08200eb920b04c0cd4359c4cc9` |
| `docs/migrations/2026-11-03-function-search-path-hardening.sql` | 734 | `61ff709310db3c85fae325df2478c2f8b78c7262` |
| `docs/migrations/2026-11-05-disable-ownerless-in-app-orders.sql` | 722 | `8ffa4417d9cec755ac388e6039619919d2dc1a8b` |
| `docs/migrations/2026-11-06-autopilot-v2-severity.sql` | 4569 | `2597887da83931e6de18e0f28336845799664a2a` |
| `docs/migrations/2026-11-06-disable-commission-rpc.sql` | 611 | `7008b4cbb6396f16e28bd1847713d31b519009c6` |
| `docs/migrations/2026-11-06-foreign-key-indexes-and-trust-badges-dedupe.sql` | 1956 | `7dbb7835ca8a2efc8ebfcbb698c2b3d04c7a9880` |
| `docs/migrations/2026-11-06-internal-rpc-grants-hardening.sql` | 2556 | `d0cd1edd40755b50ee77c1c55d23735b8ff81d6a` |
| `docs/migrations/2026-11-06-owner-helper-identity-guard.sql` | 4102 | `53c28b04b4ecf95caa856702cc845e4f96cfca21` |
| `docs/migrations/2026-11-06-public-search-resource-guard.sql` | 2316 | `494f7847737fe4ae9d8672398d68dc6e4bb03765` |
| `docs/migrations/2026-11-06-registered-interaction-rpc-hardening.sql` | 7126 | `b2b6afabcc98b90a7ada33fe1d3e2f59372556c9` |
| `docs/migrations/2026-11-06-rls-auth-initplan-optimization.sql` | 2213 | `d4049b155bb4d8294eb0ed3faebf7bde92601703` |
| `docs/migrations/2026-11-06-standing-system.sql` | 2194 | `b01797f96d55e0f511ceeefc09d759bb28376c4b` |
| `docs/migrations/2026-11-08-fix-notify-merchant-on-review.sql` | 948 | `38b633b5c16a2a60f050d74af93a73604653f3fd` |
| `docs/migrations/2026-11-09-enforce-contact-privacy.sql` | 1897 | `a27d7c8f2bcf6552cc98a77a685bcaa2383b85c3` |
| `docs/migrations/2026-11-11-2fa-totp.sql` | 1612 | `4996441c4a7563f5b204bb012a1836c6a8e152c0` |
| `docs/migrations/2026-11-11-phone-privacy-modes.sql` | 1640 | `18bfe6cf010a5a101013d1c714efa83e35d3690e` |
| `docs/migrations/2026-11-11-phone-search-v2.sql` | 6170 | `fd6f9319cbf65260768d0d45dc5a59173e754a30` |
| `docs/migrations/2026-11-11-phone-search-v3-fix.sql` | 4652 | `0d882615e2929856599ec96d8f99ef14b2c0e9f4` |
| `docs/migrations/2026-11-11-phone-search-v4.sql` | 6281 | `0b2d91f02dbf55ad92ebf4454f57d80753fd45b4` |
| `docs/migrations/2026-11-11-phone-search-v5.sql` | 6792 | `1314ed0add17e16158b9a3859b2cd5d143e0af32` |
| `docs/migrations/2026-11-11-phone-search-v6-part1.sql` | 1330 | `c95fb148f0f754066a4340c02597b183fa52d3e5` |
| `docs/migrations/2026-11-11-phone-search-v6-part2.sql` | 8221 | `396edfe2489241723741d5bd0613fa17359e7243` |
| `docs/migrations/2026-11-11-phone-search.sql` | 4090 | `10de2b7cfa553b112360422ad234fe05bf316957` |
| `docs/migrations/2026-11-11-privacy-settings.sql` | 1785 | `7dc9c9948152977c0492128e408f1b041e9ab41f` |
| `docs/migrations/2026-11-14-cleanup-demo-data.sql` | 760 | `fa0427cdbf2dd5c7958169c74ab55944c3d24943` |
| `docs/migrations/2026-11-15-add-online-orders-column.sql` | 1252 | `40b3a5e069a9c8866c2b8c1cfddd525698c8c5ab` |
| `docs/migrations/2026-11-20-can-interact-scope-authenticated-user.sql` | 2454 | `2d476bba93fb39068e8b755d0279a8f9a1417f58` |
| `docs/migrations/2026-12-02-public-business-qa-boundary.sql` | 3701 | `937e6571b1b0ef2e9547f0d9578f4cd56d6575f8` |
| `docs/migrations/2026-12-02-public-child-qa-boundary.sql` | 12681 | `0e8b24e5f812d4b6df7a92643f2e74699a45512d` |
| `docs/migrations/2026-12-02-public-search-definer-hardening.sql` | 16778 | `75352b0b7303c065be5d1da676de4e07a3bd0a38` |
| `docs/migrations/2026-12-03-home-footer-and-ad-slot-pricing.sql` | 3347 | `062af1d3fc7976f2c53a31b7b19814af035fe51a` |
| `docs/migrations/2026-12-04-atomic-subscription-approval.sql` | 16850 | `d12bbbd3eeda4661be62a197ea5d65acd0fdea0e` |
| `docs/migrations/2026-12-05-phone-search-server-only-privacy.sql` | 8320 | `c51a2c5286bbca57ce91497bbf659afcb2c2f2b0` |
| `docs/migrations/2026-12-05-profiles-self-only-read.sql` | 487 | `4ede8674aecc454eb8e2801fb1dc58aa071b8af8` |
| `docs/migrations/2026-12-06-ads-insert-requires-merchant-role.sql` | 1190 | `4ffb3995cef996eccd5f452ca445b9d9512bd73b` |
| `docs/migrations/2026-12-06-business-type-rejection-status.sql` | 839 | `44231128efa09cea480394b50149768fe9d8e345` |
| `docs/migrations/2026-12-06-orders-require-customer-identity.sql` | 797 | `c281153f07500ba92788692c2e66290d9a9b73aa` |
| `docs/migrations/2026-12-19-referral-summary-volatility.sql` | 420 | `a90a1eadc2a9209cbad00be3fbfd058e9e412dd6` |
| `web/supabase/migrations/20261211092523_business_owner_link_disable_legacy_auto_trial.sql` | 2066 | `754e91c0cd39900f5aa231275b19f74f5aa48d62` |
| `web/supabase/migrations/20261211092634_enable_pgtap_for_development_database_tests.sql` | 61 | `afd6ba66a97e21a1cff37322759798730a8d307d` |
| `web/supabase/migrations/20261211093457_can_interact_caller_scope.sql` | 2100 | `6b4e627cf880282ff06c20a6628a4eb2c55978e4` |
| `web/supabase/migrations/20261211093517_tighten_standing_and_trigger_rpc_permissions.sql` | 3965 | `a61b16696ba905e2593c0253ec1aca1fbe3446a7` |
| `web/supabase/migrations/20261211093651_can_interact_use_verified_role_claim.sql` | 1562 | `7e1e7c4d4bf5741d912a85d2d2af49e05e22d084` |
| `web/supabase/migrations/20261211093925_can_interact_validate_service_jwt_claims.sql` | 1884 | `738a13ed2be147eab27c6e311eb637c9be54e9dc` |
| `web/supabase/migrations/20261211094310_lock_unused_user_badges_rpc.sql` | 443 | `823b81e13bc9c952e53b4f9ee70172f7c0cfec57` |
| `web/supabase/migrations/20261211094514_scope_merchant_order_settings_rls_and_grants.sql` | 873 | `122e3924b3ad3b83d6869a880d1d98c60169d5a3` |
| `web/supabase/migrations/20261211094655_optimize_audit_and_phone_search_rls_uid_initplans.sql` | 857 | `a7935980c5ae0ff71dd718b151cc0ef8e6f2df56` |
| `web/supabase/migrations/20261211095233_scope_public_child_resources_and_hide_site_design_drafts.sql` | 10069 | `bd6e1cc9a98a6b6b12caf04a635ae5d949c9b0c6` |
| `web/supabase/migrations/20261211095336_grant_server_read_for_comment_projection_and_notifications.sql` | 236 | `064ab9957d855ff950a1f9a9cf21fdc37180e50a` |
| `web/supabase/migrations/20261211095426_revoke_public_execution_of_private_media_helpers.sql` | 387 | `a421bbbf577efe3af6f6131528bbc48a88144b04` |
| `web/supabase/migrations/20261211095509_preserve_self_removal_for_hidden_business_engagements.sql` | 1007 | `d0197d5c8b6a4cec604bdddcd9c08a01c258ac95` |
| `web/supabase/migrations/20261211100312_harden_public_discovery_and_private_configuration_rpcs.sql` | 4023 | `88c11629d8549f92689df73ca5fceec01f7b67b3` |
| `web/supabase/migrations/20261211100405_deduplicate_public_follower_count_inputs.sql` | 988 | `26ba602a7d2567020b920f24abf3d4e16f4279a5` |
| `web/supabase/migrations/20261211100647_cap_follower_count_inputs_with_ordinality.sql` | 1042 | `06ea8265bb1c4b31d42657c654a89d7ce1834834` |
| `web/supabase/migrations/20261211101642_deduplicate_identical_public_read_policies.sql` | 1777 | `1618f0ba0b9b1a04c4fa574938ff4ec7a1aa9b14` |
| `web/supabase/migrations/20261211101857_deduplicate_notification_type_admin_policy.sql` | 1346 | `18006f605a7cb1f4d39d329eb0ec0cd60ca3a42b` |
| `web/supabase/migrations/20261211105236_search_customer_by_phone_server_only_privacy.sql` | 7827 | `f21da8ee0080052a1c13af9ec95cdc57115fcd33` |
| `web/supabase/migrations/20261211105437_tighten_legacy_rpc_grants_and_identity_guards.sql` | 3641 | `2fc3680967cce8df5833b35558f76700787e69c9` |
| `web/supabase/migrations/20261211105842_disable_legacy_ad_delivery_rpc.sql` | 751 | `181621a5d2ef5fdb34838ab7784167a8d4d8ad1c` |
| `web/supabase/migrations/20261211113000_grant_server_reads_for_badges_and_standing_events.sql` | 1693 | `d783aa95ce078c94ad3bea4bfc7c2b704fe7b4f7` |
| `web/supabase/migrations/20261211114000_index_reviewed_foreign_key_columns.sql` | 479 | `dddeeeea8d0a4cc75068408c82555b34b82989b2` |
| `web/supabase/migrations/20261211115000_harden_start_chat_and_partner_invitation_transitions.sql` | 4066 | `070cdc89a85fce64deb4e406a8444c96ec481fc0` |
| `web/supabase/migrations/20261211120000_restrict_direct_business_reads_to_public_anon.sql` | 1926 | `86870eb0f834c28b5188d20fbd1406b39653f6c8` |
| `web/supabase/migrations/20261211121000_scope_branch_and_location_reads_to_public_businesses.sql` | 3629 | `553e19e23bdc63647deacc4eabfcde3c373268f2` |
| `web/supabase/migrations/20261216120000_make_promo_post_review_transition_idempotent.sql` | 1867 | `9506f6b3436ae62591032c98cf6cbe6480183af2` |
| `web/supabase/migrations/20261216121000_bound_merchant_business_report_period.sql` | 3599 | `0eb216a45f9e09e2f65a346463e4752cc718011c` |
| `web/supabase/migrations/20261216122000_make_chat_writes_rpc_only.sql` | 489 | `53c016f9a4f4480a2fa284029e11060daa3e0ef8` |
| `web/supabase/migrations/20261216123000_make_start_chat_idempotent_under_concurrency.sql` | 2070 | `ed11a25d000d0d4554b7477d8e9fdd6c5bc3051a` |

### SQL regression tests — 35

| Path | Bytes | Git blob |
|---|---:|---|
| `web/supabase/tests/admin-policy-alignment.test.sql` | 16618 | `195677913299bc498007efd0989d31db6fb77114` |
| `web/supabase/tests/atomic-subscription-approval.test.sql` | 10570 | `070e2c13b38909cf675ad9af0b9d3ae92c34ca71` |
| `web/supabase/tests/audit-phone-search-rls-initplan.test.sql` | 1646 | `3acaeeb9949caf0cc9f2906a710267082b8c8731` |
| `web/supabase/tests/branch-location-qa-visibility.test.sql` | 5942 | `66f937ee61b36f1dbb93c6bd1f6825c18448aa90` |
| `web/supabase/tests/business-branch-primary.test.sql` | 1240 | `09e0289efd8d94cce2f048b9706e99cc5601ef49` |
| `web/supabase/tests/business-direct-read-role-boundary.test.sql` | 3316 | `7fc44b5a9605e43eb675a3ecdd7ceb247eacf9fe` |
| `web/supabase/tests/business-media-sync.test.sql` | 3725 | `dd8fd0400a3f04aab2a58cbbd5012f10b78a5e36` |
| `web/supabase/tests/business-owner-single-activity.test.sql` | 562 | `a0f5e1231131761597b544448eb489ea0b3ce9dc` |
| `web/supabase/tests/business-owner-trial-trigger-removal.test.sql` | 1887 | `9f8307c75f5488c3964057b8bb339b2c73ad0479` |
| `web/supabase/tests/business-type-rejection-status.test.sql` | 1439 | `1249654d0051d2eebf957b1db4bb8b7fb28406e2` |
| `web/supabase/tests/can-interact-scope.test.sql` | 2438 | `51d713a8675cb58b789b2e9c1f97d2d613a8b570` |
| `web/supabase/tests/comment-parent-integrity.test.sql` | 4271 | `4b1a713bf4c1c0bdea50eaf95ebccb1d7d703822` |
| `web/supabase/tests/foreign-key-indexes.test.sql` | 1487 | `2b42c6659c1323eea9c66b6c65f2b91076307667` |
| `web/supabase/tests/function-search-path.test.sql` | 1069 | `faaf8ccde6717d2675486be442d0d040c901f4e9` |
| `web/supabase/tests/home-footer-ad-pricing.test.sql` | 3705 | `a0f349de8c1a2b999c12dedb48f0f784554a4d36` |
| `web/supabase/tests/legacy-ads-rls.test.sql` | 1967 | `fd2a030e5b26b0faddd4f6dcb4f44d547b026328` |
| `web/supabase/tests/merchant-order-settings-rls.test.sql` | 4360 | `58d3ba34423c40760e53834e067c17d1bb3022f1` |
| `web/supabase/tests/order-request-customer-identity.test.sql` | 1640 | `10f1c27189951eb571514eaebfc91693f54bdbce` |
| `web/supabase/tests/phone-search-privacy.test.sql` | 3868 | `aabe0562703107cf6bf463f29a642da936b23587` |
| `web/supabase/tests/profiles-self-only-read.test.sql` | 5797 | `cb4655c1ba5d8737c6efb6ec5ec4e14ed6adf15e` |
| `web/supabase/tests/public-child-privacy-boundaries.test.sql` | 12910 | `30c8133f30e9b59983ca5e9301fe5eb31ba6526d` |
| `web/supabase/tests/public-discovery-rpc-boundaries.test.sql` | 5466 | `1f9ccfdc8d4ea6f07e1e2fce9973734b38f47181` |
| `web/supabase/tests/public-qa-fixture-boundary.test.sql` | 34822 | `dfe29cfc47bc4247fc71c91cf1270b7171f15744` |
| `web/supabase/tests/registered-interaction-auth.test.sql` | 2002 | `cccd12da1570dc39aac184b135af172ef2d4db29` |
| `web/supabase/tests/reputation-policy.test.sql` | 2122 | `08a19ef730a146653a7ef6a1a181f20e5e3d9fe1` |
| `web/supabase/tests/rls-audit.sql` | 6923 | `fe379e38341bf7b741038aea822151225252265b` |
| `web/supabase/tests/rls.test.sql` | 7882 | `53068b33f240ea289d06bc1dbdbb47fe28c0b3f6` |
| `web/supabase/tests/security-boundary-catalog.test.sql` | 35048 | `f042db9f2fbb561f95353c6ccdcb92d4205d5aa4` |
| `web/supabase/tests/security-definer-badge-verification-identity.test.sql` | 5487 | `17a996f24e7e9b6e5806df0b15cacc70322c5ff3` |
| `web/supabase/tests/security-definer-legacy-rpc-lockdown.test.sql` | 5971 | `4d2b17f3562d748328ebda99873ebbabec8f46d8` |
| `web/supabase/tests/security-definer-rpc-boundaries.test.sql` | 13854 | `244b654e7e56ab37ac8c5828baac74e16d347dc2` |
| `web/supabase/tests/server-only-table-read-grants.test.sql` | 2268 | `37102c8bbc41e23fd5da8f2b768f75595223873b` |
| `web/supabase/tests/standing-and-trigger-rpc-permissions.test.sql` | 6556 | `afe035e9ea099b210a4d8084ed6bdb83c6f488d3` |
| `web/supabase/tests/start-chat-qa-boundary.test.sql` | 1688 | `bae09a1332af51905d27c7a1fdac66d0480bc9fc` |
| `web/supabase/tests/user-badges-rpc-lockdown.test.sql` | 1097 | `d5159b87944dc4862009c1b81d039d211c96c5f7` |

### Retired QA scripts — 5

| Path | Bytes | Git blob |
|---|---:|---|
| `docs/qa/2026-10-30-qa-seed.sql` | 463 | `4258a14727b38843e77fda55900d0ae441516c15` |
| `docs/qa/cleanup-demo-data.sql` | 485 | `20fcfd61dd3b890cb873c9713841d27bd9a01a6f` |
| `docs/qa/fixture-registry.sql` | 463 | `4258a14727b38843e77fda55900d0ae441516c15` |
| `docs/qa/verify-launch-unified.sql` | 567 | `a2369577f6ca847bf2498491991fcaf28d517bda` |
| `docs/qa/verify-launch.sql` | 567 | `a2369577f6ca847bf2498491991fcaf28d517bda` |

### Retired rollback scripts — 5

| Path | Bytes | Git blob |
|---|---:|---|
| `docs/rollback/2026-12-09-activities-self-read-down.sql` | 371 | `f6944234e790fda5e696d1564f09dc7885bfeece` |
| `docs/rollback/2026-12-09-ads-insert-down.sql` | 352 | `adfb1868e4edd5366677b9ac3a7586cd55e53e87` |
| `docs/rollback/2026-12-09-businesses-grants-down.sql` | 371 | `836a476f36bc7e26b7aca3d3876fc8107ee9ac28` |
| `docs/rollback/2026-12-09-orders-identity-down.sql` | 363 | `1da95d2f0a5370891ed0d0dfbe34be979c36acaa` |
| `docs/rollback/2026-12-09-profiles-read-down.sql` | 381 | `66b50504f7b66c89aac9801b65025eb97f153a79` |

### Retired seed/cleanup scripts — 9

| Path | Bytes | Git blob |
|---|---:|---|
| `docs/seeds/01-qa-businesses-50-2026-12-02.sql` | 406 | `8d650a61fd0cb02023e604e721c255457a8f037f` |
| `docs/seeds/02-qa-offers-2026-12-02.sql` | 406 | `8d650a61fd0cb02023e604e721c255457a8f037f` |
| `docs/seeds/03-qa-trending-boost-2026-12-02.sql` | 406 | `8d650a61fd0cb02023e604e721c255457a8f037f` |
| `docs/seeds/05-qa-ads-2026-12-02.sql` | 406 | `8d650a61fd0cb02023e604e721c255457a8f037f` |
| `docs/seeds/06-qa-dashboard-2026-12-02.sql` | 417 | `e5f37b4eaea10620bf6237e4c279ccca5a8aee5b` |
| `docs/seeds/99-cleanup-qa-2026-12-02.sql` | 417 | `e5f37b4eaea10620bf6237e4c279ccca5a8aee5b` |
| `docs/seeds/approve-customer1-reviews.sql` | 417 | `e5f37b4eaea10620bf6237e4c279ccca5a8aee5b` |
| `docs/seeds/cleanup.sql` | 417 | `e5f37b4eaea10620bf6237e4c279ccca5a8aee5b` |
| `docs/seeds/demo-businesses.sql` | 417 | `e5f37b4eaea10620bf6237e4c279ccca5a8aee5b` |
