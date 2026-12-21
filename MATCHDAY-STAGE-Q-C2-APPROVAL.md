# Stage Q, Q-c2: John's formal approval and closure (21 December 2026, 13:57)

**Received 21 December 2026, 13:57, as an attached text. Kept here word for word.**

It formally approves and closes Q-c2 at final build `1.8.0-matchday-qc2b`, tested code `126d6c5`, checkpoint record `1c5f7e7`,
with steps 1 to 3, the safe carry-over fallback and step 4 withdrawn. It accepts the Galaxy session without a repeat; the final
build goes into the next agreed Galaxy session, and the records keep the measured Q-c2 test build apart from the final build. The
acceptance criteria are unchanged: this is approval of the development checkpoint, not acceptance that the final performance
requirements are met, and the unmet targets stay explicitly in the backlog (Q40). The warm-match outlier may stay out of the
headline comparison, the measurement kept and the small sample acknowledged. Options 10A and 10B stay deferred, not authorised.
**Q-c3 (smoothness and memory) is authorised within 1.5 working days**, with his priorities, both timing measures recorded, and the
checkpoint deliverables of his section 6. Q-c4 is not to start until Q-c3 is reviewed and approved.

---

Thanks for the comprehensive updated report and for consolidating my Galaxy benchmark results.

I'm satisfied that all the outstanding requirements for closing Q-c2 have been addressed.

1. Formal Q-c2 approval

I formally approve and close Q-c2:

- Final build: "1.8.0-matchday-qc2b"
- Tested code: "126d6c5"
- Checkpoint record: "1c5f7e7"

I'm happy with the retention of Steps 1 to 3, the safe carry-over fallback and the complete withdrawal of Step 4.

I'm particularly pleased that all scene fingerprints, second-half comparisons and carry-over checks remain intact, and that no new regression failures have been introduced.

Please record my approval and update the project backlog accordingly.

2. Galaxy testing

I'm happy to accept the completed Galaxy benchmarking session and do not need to repeat the tests following the withdrawal of Step 4.

Please retain the distinction between the directly measured Q-c2 test build and the final Q-c2b build in the records.

We can incorporate the final build into our next agreed Galaxy benchmarking session rather than undertake another separate round of testing now.

3. Performance acceptance criteria

The original acceptance criteria remain unchanged.

I accept the closure of Q-c2 with several targets unmet. This is approval of the completed development checkpoint, not acceptance that all final performance requirements have been satisfied.

Please retain the outstanding targets explicitly in the backlog.

I'm also happy with the decision to exclude the warm-match outlier from the headline comparison, provided the original measurement remains in the record and the limited sample size is acknowledged.

4. Option 10A and 10B

It's encouraging that the background-worker compatibility test passed in all eight Galaxy runs.

However, both options remain deferred until after Q-c3.

No implementation of either option is authorised.

We will reconsider whether the additional development time is commercially justified once we have assessed the improvements to playback smoothness and overall responsiveness.

5. Authorisation to proceed with Q-c3

Please proceed with Q-c3 – Smoothness and memory, within the existing estimate of 1.5 working days.

Please retain our agreed priorities:

- Identify and address the actual causes of the second-half playback pauses.
- Investigate the pause immediately after the first picture.
- Reduce unnecessary player picture and canvas creation during playback.
- Address garbage collection pauses.
- Improve frame pacing on less powerful devices.
- Investigate and resolve Q25 and Q30.
- Review memory usage, including the rules-on preview and retained first-half state.

Please continue to record both tap-to-first-picture and tap-to-moving-playback, distinguishing match preparation from genuine playback interruptions.

I would particularly like to see the frequency and duration of genuine freezes reduced, rather than simply improvements to average frame rates.

Please retain the 250 ms worst-frame target and the existing slow-frame targets.

No reduction in graphical quality, animation quality, matchday pace or gameplay integrity is authorised.

6. Q-c3 checkpoint

At the completed checkpoint, please provide:

- The updated customer, development and rules-on preview builds.
- Controlled before-and-after performance measurements against Q-c2b and the fixed Q-b5f reference.
- An explanation of the causes of the identified pauses and the effectiveness of the fixes.
- Frame pacing, memory and slower-phone stand-in results.
- Progress against Q25 and Q30.
- Full regression and integrity results.
- Progress against all relevant acceptance criteria.
- Your updated recommendation on Options 10A and 10B.
- Any outstanding issues and their implications for Q-c4 and Q-d.

Please let me know early if any significant difficulties arise or the agreed estimate looks likely to be exceeded.

7. Remaining safeguards

All existing development safeguards remain unchanged.

All work stays on "milestone-4-matchday".

No merge to main, deployment, release tag, history rewrite or activation of the substitution rules in the standard or production build is authorised.

Please do not commence Q-c4 until Q-c3 has been formally reviewed and approved.

Thanks again. I'm satisfied with Q-c2 and happy to proceed with Q-c3.