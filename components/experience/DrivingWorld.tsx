"use client";

import React, { useRef } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import Road from "./Road";
import Environment from "./Environment";
import Car from "./Car";
import RoadSign from "./RoadSign";
import RoadBillboard, { BillboardItem } from "./RoadBillboard";
import {
  ACHIEVEMENTS_DATA,
  EXPERIENCE_DATA,
  PROFILE_DATA,
  ROAD_DESTINATIONS,
  SHOWCASE_PROJECTS,
  SKILLS_GROUPS,
} from "@/lib/portfolioData";
import { ROAD_TOTAL_LENGTH, getRoadFrame } from "@/lib/roadCurve";
import {
  useDrivingControls,
  touchControls,
} from "@/hooks/useDrivingControls";
import { drivingTelemetry, useDrivingStore } from "@/store/drivingStore";

interface DrivingWorldProps {
  isMobile?: boolean;
}

// Pre-allocated scratch vectors for 60fps loop
const _roadPos = new THREE.Vector3();
const _roadTan = new THREE.Vector3();
const _roadRight = new THREE.Vector3();
const _carWorldPos = new THREE.Vector3();
const _targetCamPos = new THREE.Vector3();
const _lookTarget = new THREE.Vector3();

const MAX_SPEED = 26; // m/s (~93 km/h)
const MAX_REVERSE = -8;
const ACCEL = 18;
const BRAKE_FORCE = 34;
const DRAG = 8.5;
const MAX_LATERAL = 3.2;

const ROAD_BILLBOARDS: BillboardItem[] = [
  // Section 01: Start Here
  {
    id: "bb-start",
    destinationId: "start",
    t: 0.095,
    side: "right",
    tag: "Profile • 4+ Years",
    title: PROFILE_DATA.name,
    body: "Frontend & React Native Developer crafting fast, SEO-ready web apps and mobile games.",
    footer: "React.js • Next.js • TypeScript • Click to View Profile",
    accentHex: "#ea580c",
  },
  // Section 02: Experience Highway
  ...EXPERIENCE_DATA.map((exp, idx) => ({
    id: `bb-exp-${idx}`,
    destinationId: "experience" as const,
    t: 0.25 + idx * 0.065,
    side: (idx % 2 === 0 ? "left" : "right") as "left" | "right",
    tag: exp.period,
    title: `${exp.role}`,
    body: `${exp.company} — ${exp.highlights[0]}`,
    footer: exp.location,
    accentHex: "#0284c7",
  })),
  // Section 03: Skills Highway
  ...SKILLS_GROUPS.map((group, idx) => ({
    id: `bb-skill-${idx}`,
    destinationId: "skills" as const,
    t: 0.425 + idx * 0.04,
    side: (idx % 2 === 0 ? "right" : "left") as "left" | "right",
    tag: `Skill Stack 0${idx + 1}`,
    title: group.title,
    body: group.items.join(" • "),
    footer: "Click billboard to inspect full skills",
    accentHex: group.color,
  })),
  // Section 04: Project Junction
  ...SHOWCASE_PROJECTS.map((proj, idx) => ({
    id: `bb-proj-${idx}`,
    destinationId: "projects" as const,
    t: 0.635 + idx * 0.035,
    side: (idx % 2 === 0 ? "left" : "right") as "left" | "right",
    tag: `${proj.category} • ${proj.badge}`,
    title: proj.title,
    body: proj.description,
    footer: proj.tech.slice(0, 4).join(" • "),
    accentHex: "#7c3aed",
  })),
  // Section 05: Achievement Point
  ...ACHIEVEMENTS_DATA.slice(0, 2).map((ach, idx) => ({
    id: `bb-ach-${idx}`,
    destinationId: "achievements" as const,
    t: 0.88 + idx * 0.03,
    side: (idx % 2 === 0 ? "right" : "left") as "left" | "right",
    tag: ach.metric,
    title: ach.title,
    body: ach.description,
    footer: "Click to view all 4 achievements",
    accentHex: "#d97706",
  })),
  // Section 06: Final Destination
  {
    id: "bb-contact",
    destinationId: "contact",
    t: 0.968,
    side: "right",
    tag: "Open to Remote Roles",
    title: "Let's Build Together",
    body: `Email: ${PROFILE_DATA.email} | GitHub: github.com/harmil007`,
    footer: "Click to open Contact, LinkedIn & Resume",
    accentHex: "#65a30d",
  },
];

export default function DrivingWorld({ isMobile = false }: DrivingWorldProps) {
  const carRef = useRef<THREE.Group>(null);
  const { camera } = useThree();
  const keysRef = useDrivingControls();

  const lastZoneRef = useRef<string>("start");
  const lastNearbyRef = useRef<string | null>("start");

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const state = useDrivingStore.getState();

    // Handle direct jump from DestinationMenu
    if (state.jumpRequest) {
      drivingTelemetry.t = state.jumpRequest.t;
      drivingTelemetry.speed = 0;
      drivingTelemetry.lateralOffset = 0;
      drivingTelemetry.steerAngle = 0;
      const openId = state.jumpRequest.openPanel;
      state.clearJumpRequest();
      if (openId) {
        state.openPanel(openId);
      }
    }

    const keys = keysRef.current;
    const isForward = keys.forward || touchControls.forward;
    const isBackward = keys.backward || touchControls.backward;
    const isLeft = keys.left || touchControls.left;
    const isRight = keys.right || touchControls.right;
    const isBrake = keys.brake || touchControls.brake;

    // Pause acceleration when reading an HTML destination panel
    const isReading = state.activePanel !== null;

    if (isReading) {
      drivingTelemetry.speed = THREE.MathUtils.lerp(
        drivingTelemetry.speed,
        0,
        dt * 5
      );
    } else if (isForward) {
      // Manual throttle overrides autodrive
      if (state.autoDrive) state.setAutoDrive(false);
      drivingTelemetry.speed = Math.min(
        MAX_SPEED,
        drivingTelemetry.speed + ACCEL * dt
      );
    } else if (isBrake) {
      if (state.autoDrive) state.setAutoDrive(false);
      if (drivingTelemetry.speed > 0) {
        drivingTelemetry.speed = Math.max(
          0,
          drivingTelemetry.speed - BRAKE_FORCE * dt
        );
      } else {
        drivingTelemetry.speed = Math.min(
          0,
          drivingTelemetry.speed + BRAKE_FORCE * dt
        );
      }
    } else if (isBackward) {
      if (state.autoDrive) state.setAutoDrive(false);
      drivingTelemetry.speed = Math.max(
        MAX_REVERSE,
        drivingTelemetry.speed - ACCEL * 0.85 * dt
      );
    } else if (state.autoDrive) {
      // Smooth Slow Roads style autodrive cruise (~50 km/h)
      const cruiseSpeed = 14;
      drivingTelemetry.speed = THREE.MathUtils.lerp(
        drivingTelemetry.speed,
        cruiseSpeed,
        dt * 1.8
      );
      // Gently center car in lane
      drivingTelemetry.lateralOffset = THREE.MathUtils.lerp(
        drivingTelemetry.lateralOffset,
        0,
        dt * 1.6
      );
      if (drivingTelemetry.t >= 0.96) {
        state.setAutoDrive(false);
      }
    } else {
      // Natural rolling coasting drag
      if (Math.abs(drivingTelemetry.speed) < 0.08) {
        drivingTelemetry.speed = 0;
      } else if (drivingTelemetry.speed > 0) {
        drivingTelemetry.speed = Math.max(
          0,
          drivingTelemetry.speed - DRAG * dt
        );
      } else {
        drivingTelemetry.speed = Math.min(
          0,
          drivingTelemetry.speed + DRAG * dt
        );
      }
    }

    // Steering response scaled gently by speed
    const steerInput = (isLeft ? -1 : 0) + (isRight ? 1 : 0);
    const targetSteer = steerInput * 0.65;
    drivingTelemetry.steerAngle = THREE.MathUtils.lerp(
      drivingTelemetry.steerAngle,
      targetSteer,
      dt * 9
    );

    if (Math.abs(drivingTelemetry.speed) > 0.25 && steerInput !== 0) {
      const speedFactor = Math.min(1, Math.abs(drivingTelemetry.speed) / 10);
      const dir = drivingTelemetry.speed >= 0 ? 1 : -1;
      drivingTelemetry.lateralOffset +=
        steerInput * dir * 6.5 * speedFactor * dt;
      drivingTelemetry.lateralOffset = Math.max(
        -MAX_LATERAL,
        Math.min(MAX_LATERAL, drivingTelemetry.lateralOffset)
      );
    }

    // Advance along road spline
    const deltaT = (drivingTelemetry.speed * dt) / ROAD_TOTAL_LENGTH;
    drivingTelemetry.t = Math.max(
      0.008,
      Math.min(0.985, drivingTelemetry.t + deltaT)
    );
    drivingTelemetry.distanceKm = drivingTelemetry.t * 7.6;

    // Position car on road surface
    getRoadFrame(drivingTelemetry.t, _roadPos, _roadTan, _roadRight);

    _carWorldPos
      .copy(_roadPos)
      .addScaledVector(_roadRight, drivingTelemetry.lateralOffset);

    if (carRef.current) {
      carRef.current.position.copy(_carWorldPos);

      // Align car forward (-Z in local space) with road tangent + slight steer yaw
      const yaw =
        Math.atan2(-_roadTan.x, -_roadTan.z) -
        drivingTelemetry.steerAngle * 0.14;
      const pitch = Math.asin(Math.max(-0.5, Math.min(0.5, _roadTan.y)));
      carRef.current.rotation.set(pitch, yaw, 0, "YXZ");
    }

    // Cinematic third-person follow camera
    const speedRatio = Math.max(0, drivingTelemetry.speed / MAX_SPEED);
    const camDistance = 7.4 + speedRatio * 1.4;
    const camHeight = 3.05 + speedRatio * 0.35;

    _targetCamPos
      .copy(_carWorldPos)
      .addScaledVector(_roadTan, -camDistance)
      .addScaledVector(_roadRight, -drivingTelemetry.steerAngle * 0.6);
    _targetCamPos.y += camHeight;

    camera.position.lerp(_targetCamPos, 1 - Math.exp(-dt * 6.5));

    _lookTarget
      .copy(_carWorldPos)
      .addScaledVector(_roadTan, 8.5);
    _lookTarget.y += 1.25;
    camera.lookAt(_lookTarget);

    // Detect nearby road sign & active zone without spamming React state
    let closestDest = ROAD_DESTINATIONS[0];
    let minDiff = Infinity;
    for (const dest of ROAD_DESTINATIONS) {
      const diff = Math.abs(drivingTelemetry.t - dest.t);
      if (diff < minDiff) {
        minDiff = diff;
        closestDest = dest;
      }
    }

    const nextNearby = minDiff < 0.04 ? closestDest.id : null;
    if (nextNearby !== lastNearbyRef.current) {
      lastNearbyRef.current = nextNearby;
      state.setNearbySign(nextNearby);
    }

    if (closestDest.id !== lastZoneRef.current) {
      lastZoneRef.current = closestDest.id;
      state.setCurrentZone(closestDest.id);
    }
  });

  return (
    <>
      <Environment isMobile={isMobile} />
      <Road />
      <Car ref={carRef} />
      {ROAD_DESTINATIONS.map((dest) => (
        <RoadSign key={dest.id} destination={dest} />
      ))}
      {ROAD_BILLBOARDS.map((bb) => (
        <RoadBillboard key={bb.id} billboard={bb} />
      ))}
    </>
  );
}
