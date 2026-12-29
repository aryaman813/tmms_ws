import { useState } from 'react'

import { publishThirdPersonCamControl } from '../../services/rosbridge'
import { useGimbalControl } from '../../hooks/useGimbalControl'
import { useRos } from '../../hooks/useRos'

import { CameraWidget } from './CameraWidget'
import { GimbalHoldButton } from './GimbalHoldButton'

const GIMBAL_STEP_DEG = 2.0

// Set true only after verifying the actuator's commands, stopping behavior,
// travel limits and clearance on the robot.
const HEIGHT_CONTROL_VERIFIED = true

const labelStyle = {
  fontFamily: 'var(--font-mono)',
  fontSize: 9,
  color: 'var(--text-dim)',
}

function HeightButton({ command, disabled, children, title }) {
  return (
    <button
      type="button"
      className="btn-icon px-2 py-0.5"
      title={title}
      disabled={disabled}
      style={{ fontSize: 11 }}
      onClick={(event) => {
        event.currentTarget.blur()
        publishThirdPersonCamControl(command)
      }}
    >
      {children}
    </button>
  )
}

// Also used by the POI modal.
export function CamControls() {
  const { connected } = useRos()
  const { ready, busy, fault, step, recenter } = useGimbalControl()

  const heightReady = connected && HEIGHT_CONTROL_VERIFIED

  return (
    <>
      <div
        className="flex items-center justify-center gap-4 flex-shrink-0 px-3"
        style={{
          minHeight: 36,
          borderTop: '1px solid var(--border)',
          background: 'var(--panel-bg)',
        }}
      >
        <span style={{ ...labelStyle, letterSpacing: '0.06em' }}>
          CAM CTRL
        </span>

        {/* Pitch */}
        <div className="flex items-center gap-1">
          <GimbalHoldButton
            title="Pitch up"
            disabled={!ready}
            onStep={() => step(GIMBAL_STEP_DEG, 0)}
          >
            ▲
          </GimbalHoldButton>

          <span style={labelStyle}>PITCH</span>

          <GimbalHoldButton
            title="Pitch down"
            disabled={!ready}
            onStep={() => step(-GIMBAL_STEP_DEG, 0)}
          >
            ▼
          </GimbalHoldButton>
        </div>

        {/* Yaw */}
        <div className="flex items-center gap-1">
          <GimbalHoldButton
            title="Yaw left"
            disabled={!ready}
            onStep={() => step(0, -GIMBAL_STEP_DEG)}
          >
            ◄
          </GimbalHoldButton>

          <span style={labelStyle}>YAW</span>

          <GimbalHoldButton
            title="Yaw right"
            disabled={!ready}
            onStep={() => step(0, GIMBAL_STEP_DEG)}
          >
            ►
          </GimbalHoldButton>
        </div>

        <button
          type="button"
          className="btn-icon px-2 py-0.5"
          title="Return the gimbal to its neutral position"
          disabled={!ready || busy}
          style={{ fontSize: 11 }}
          onClick={(event) => {
            event.currentTarget.blur()
            recenter()
          }}
        >
          RECENTER
        </button>

        {/* Height actuator: one command per click */}
        <div className="flex items-center gap-1">
          <HeightButton
            command="z+"
            title="Height up"
            disabled={!heightReady}
          >
            ▲
          </HeightButton>

          <span style={labelStyle}>HEIGHT</span>

          <HeightButton
            command="z-"
            title="Height down"
            disabled={!heightReady}
          >
            ▼
          </HeightButton>
        </div>
      </div>

      {fault && (
        <div
          role="status"
          style={{
            padding: '4px 8px',
            fontFamily: 'var(--font-mono)',
            fontSize: 10,
            color: 'var(--text-dim)',
          }}
        >
          {fault}
        </div>
      )}
    </>
  )
}

export function ThirdPersonWidget() {
  const [view, setView] = useState('rgb')
  const isThermal = view === 'thermal'

  const topicName = isThermal
    ? '/z2_thermal_cam/compressed'
    : '/third_person_cam/compressed'

  return (
    <CameraWidget
      key={view}
      topicName={topicName}
      title={`3RD PERSON · ${isThermal ? 'THERMAL' : 'RGB'}`}
      headerExtra={
        <button
          type="button"
          className="btn-icon"
          style={{ padding: '1px 6px', fontSize: 9 }}
          title={`Switch to ${isThermal ? 'RGB' : 'thermal'} camera`}
          onClick={() => setView(isThermal ? 'rgb' : 'thermal')}
        >
          {isThermal ? 'SHOW RGB' : 'SHOW THERMAL'}
        </button>
      }
      footer={<CamControls />}
    />
  )
}