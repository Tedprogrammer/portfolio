---
title: "SO-101 Robotic Arm"
description: "Two 3D-printed arms: move the controller by hand and the follower copies it."
date: "2026-12-04"
---

I'm building an SO-101 pair, an open-source design by [TheRobotStudio](https://github.com/TheRobotStudio/SO-ARM100). I printed, assembled and wired both arms, then wrote my own motion control in Python.

## Working now

- The follower copies the controller arm using LeRobot.
- My own Python code reads, records and replays movements.
- I type a point in millimetres and the gripper moves to it.

## Next

- Make the arm land more accurately, mainly in height.
- Add cameras.

## Tools

- 3D printing
- Feetech STS3215 servos
- Python and LeRobot

Test results are in the [build log on GitHub](https://github.com/Tedprogrammer/SO-101-Build-Log).
