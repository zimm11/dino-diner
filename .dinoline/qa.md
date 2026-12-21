# Diner checks

Run `/usr/local/bin/node --test` in the approved offline PaxLine check image.
Use a fresh database for each automated test. Check the status and body of
the HTTP responses. The test suite needs no internet connection or setup.

In a running preview, serve one guest and reload. Only that guest should
be full. Serve the remaining guests and check the count. Reset the tables
and verify that all four are hungry again. Check keyboard controls and a
narrow screen. Record any browser checks you could not run.

When reviewing a Hungry only candidate, verify both API responses and reject invalid or repeated queries. In a fresh PaxBox VM with the candidate running, serve Pax and enable the filter. Tables 02–04 should remain and the count should still read **1 of 4 served**. Serve the remaining diners, check the empty state and reset. The starter deliberately lacks this filter.
