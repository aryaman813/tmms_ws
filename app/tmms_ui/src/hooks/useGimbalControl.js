import { useCallback, useSyncExternalStore } from 'react'

import { stepThirdPersonGimbal, recenterThirdPersonGimbal } from '../services/rosbridge'
import { useRos } from './useRos'
import { useTopicActivity } from './useTopicActivity'

const REQUEST_TIMEOUT_MS = 6000

// Shared by CamControls instances in this browser tab.
let requestPending = false
let faultMessage = ''
const listeners = new Set()

function subscribeToFault(listener) {
    listeners.add(listener)
    return () => listeners.delete(listener)
}

function getFault() {
    return faultMessage
}

function getPending() {
    return requestPending
}

function setFault(message) {
    faultMessage = message
    listeners.forEach((listener) => listener())
}

export function useGimbalControl() {
  const { connected } = useRos()

  const { active, lastMsg } = useTopicActivity(
    '/gimbal/state',
    'z2mini_msgs/msg/GimbalState',
    1500
  )

  const fault = useSyncExternalStore(subscribeToFault, getFault)
  const busy = useSyncExternalStore(subscribeToFault, getPending)

  const ready =
    connected &&
    active &&
    lastMsg?.link_ok === true &&
    !fault

  // Both step and recenter use the same request lock and timeout handling.
  const send = useCallback((startRequest) => {
    if (!ready || requestPending || faultMessage) return

    requestPending = true
    listeners.forEach((listener) => listener())

    let finished = false

    function finish(error = '') {
      if (finished) return
      finished = true

      clearTimeout(timer)

      // Latch the fault before allowing another request.
      if (error) setFault(error)

      requestPending = false
      listeners.forEach((listener) => listener())
    }

    const timer = setTimeout(() => {
      finish('Gimbal request timed out. Check the camera and connection.')
    }, REQUEST_TIMEOUT_MS)

    const onResult = (result) => {
      if (!result.success) {
        finish(result.message || 'Gimbal rejected the request.')
        return
      }

      finish()
    }

    const onError = (error) => {
      finish(`Gimbal request failed or is uncertain: ${String(error)}`)
    }

    try {
      startRequest(onResult, onError)
    } catch (error) {
      onError(error)
    }
  }, [ready])

  const step = useCallback((pitchDegrees, yawDegrees) => {
    send((onResult, onError) => {
      stepThirdPersonGimbal(
        pitchDegrees,
        yawDegrees,
        onResult,
        onError
      )
    })
  }, [send])

  const recenter = useCallback(() => {
    send((onResult, onError) => {
      recenterThirdPersonGimbal(onResult, onError)
    })
  }, [send])

  return { ready, busy, fault, step, recenter }
}