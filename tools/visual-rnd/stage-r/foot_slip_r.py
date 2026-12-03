#!/usr/bin/env python3
"""
Stage R: how far a planted foot slides over the grass, for a running cycle of the game's and for the fuller ones.
  python3 tools/visual-rnd/stage-r/foot_slip_r.py --joints tools/visual-rnd/stage-r/joints-r.json [--out <json>]
The game moves a runner smoothly and shows his legs as a few held pictures (iso-actors.js: the distance he has covered picks
the frame). While one picture is held, the body moves on and carries the planted foot with it; at the next picture the foot
jumps back to where the new pose puts it. A foot that is truly planted would stay on one spot of the grass, so for every
frame in which a foot is down (the lower foot, its ankle within 8 cm of the ground) two things are measured, in metres on the pitch
and in pixels at the game's largest drawing scale (24 a metre):
  slide  how far the foot is carried while its picture is held: the cycle's length divided by its number of frames
  jump   how far the foot's place on the grass differs between one picture and the next while it is down: zero when the
         pose moves the foot back under the body exactly as fast as the body moves on
A cycle with twice the pictures halves the slide. Slip does not depend on who paints the frames: it belongs to the poses.
The cycle's length is the game's own (iso-actors.js GAIT): 4.05 m flat out, down to 1.5 m at a jog.
"""
import argparse, json
P = 24
def cycle(J, pose, n):
    return [J['poses'][f'{pose}:{i}']['joints'] for i in range(n)]
def measure(frames, length):
    n = len(frames); step = length/n; jumps = []; down = 0
    for i in range(n):
        a, b = frames[i], frames[(i + 1) % n]
        for foot in ('footL', 'footR'):
            if a[foot][2] < 0.08 and b[foot][2] < 0.08:      # down in both pictures: its place on the grass should not change
                down += 1; jumps.append(abs((b[foot][0] + step) - a[foot][0]))      # the body has moved on by one step between the two
    return { 'frames': n, 'cycle_m': length, 'slide_m': round(step, 3), 'slide_px': round(step*P, 1), 'stance_pairs': down,
             'jump_mean_m': round(sum(jumps)/len(jumps), 3) if jumps else None, 'jump_max_m': round(max(jumps), 3) if jumps else None, 'jump_mean_px': round(sum(jumps)/len(jumps)*P, 1) if jumps else None }
def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--joints', required=True); ap.add_argument('--out', default=''); a = ap.parse_args(); J = json.load(open(a.joints)); res = {}
    for name, pose, n in (("the game's run, 6 frames", 'run', 6), ("the game's run sampled twice as often, 12 frames", 'run12', 12), ('the fuller stride, 12 frames', 'stride', 12)):
        res[name] = { f'{L} m a cycle': measure(cycle(J, pose, n), L) for L in (4.05, 2.7, 1.5) }
        for k, v in res[name].items(): print(f'{name:50s} {k:14s} slide {v["slide_px"]:5.1f} px a frame | planted-foot jump between frames: mean {v["jump_mean_px"]} px, max {v["jump_max_m"]} m ({v["stance_pairs"]} pairs)')
    if a.out: json.dump(res, open(a.out, 'w'), indent=1)
if __name__ == '__main__': main()
