import { useCallback, useEffect, useRef } from 'react'

const HOLD_DELAY_MS = 350
const REPEAT_MS = 100

export function GimbalHoldButton({ children, disabled, onStep, title }) {
    const delayRef = useRef(null)
    const repeatRef = useRef(null)
    const onStepRef = useRef(onStep)

    // Timers should use the latest version of the callback.
    useEffect(() => {
        onStepRef.current = onStep
    }, [onStep])

    const stop = useCallback(() => {
        clearTimeout(delayRef.current)
        clearInterval(repeatRef.current)

        delayRef.current = null
        repeatRef.current = null
    }, [])

    useEffect(() => {
        if (disabled) stop()},
        [disabled, stop])
    
    useEffect(() => {
        window.addEventListener('blur', stop)

        return () => {
            window.removeEventListener('blur', stop)
            stop()
        }
    }, [stop])

    function start(event) {
        if (event.button !== 0) return

        event.currentTarget.setPointerCapture(event.pointerId)
        stop()

        // One step immediately.
        onStepRef.current()

        // Repeat while the button remains held.
        delayRef.current = setTimeout(() => {
            repeatRef.current = setInterval(() => {
                onStepRef.current()
            }, REPEAT_MS)
        }, HOLD_DELAY_MS)
    }

    return (
        <button
            type="button"
            className="btn-icon px-2 py-0.5"
            title={`${title} - hold to repeat`}
            disabled={disabled}
            style={{ fontSize: 11, touchAction: 'none'}}
            onPointerDown={start}
            onPointerUp={stop}
            onPointerCancel={stop}
            onLostPointerCapture={stop}
            onContextMenu={(event) => event.preventDefault()}
            onClick={(event) => {
                // Keyboard activation sends one step. Pointer clicks are handled above.
                if (event.detail == 0) onStepRef.current()
            }} 
        >
            {children}
        </button>    
    )
}
