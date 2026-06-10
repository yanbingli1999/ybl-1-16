import { useEffect, useRef, useState, useCallback } from 'react'
import { useGameStore } from '@/store/useGameStore'
import { getAftermathConfig, type AccidentType } from '@/data/gameData'
import { AlertTriangle, RotateCcw, CheckCircle, XCircle } from 'lucide-react'

export default function AftermathMiniGame() {
  const gamePhase = useGameStore(s => s.gamePhase)
  const aftermath = useGameStore(s => s.aftermath)
  const diagnosisResult = useGameStore(s => s.diagnosisResult)
  const startAftermath = useGameStore(s => s.startAftermath)
  const completeAftermath = useGameStore(s => s.completeAftermath)
  const retryAftermath = useGameStore(s => s.retryAftermath)
  const dismissAccident = useGameStore(s => s.dismissAccident)

  const [showIntro, setShowIntro] = useState(false)

  useEffect(() => {
    if (gamePhase === 'accident') {
      setShowIntro(true)
    } else {
      setShowIntro(false)
    }
  }, [gamePhase])

  if (gamePhase !== 'aftermath' && !showIntro) return null

  if (showIntro) {
    return <AftermathIntro onStart={startAftermath} onSkip={dismissAccident} />
  }

  if (!aftermath.active || !aftermath.type) return null

  const config = getAftermathConfig(aftermath.type)

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/80 backdrop-blur-md accident-overlay-bg" />
      <div className="relative z-10 w-full max-w-lg mx-4">
        <div className="bg-gray-900/95 border-2 border-cyan-800/50 rounded-2xl p-6 shadow-2xl shadow-cyan-900/30">
          <div className="flex items-center gap-3 mb-4">
            <span className="text-4xl">{config.emoji}</span>
            <div>
              <h2 className="font-display text-xl text-cyan-300 tracking-wider">
                医疗事故善后
              </h2>
              <p className="text-xs text-gray-500">{config.title}</p>
            </div>
          </div>

          <div className="flex items-center justify-between mb-4 px-2 py-2 bg-gray-800/50 rounded-lg">
            <div className="flex items-center gap-2">
              <span className="text-xs text-gray-400">损失总计</span>
              <span className="font-display text-lg text-red-400">-{aftermath.totalLoss} ⬡</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-gray-400">重试次数</span>
              <div className="flex gap-1">
                {Array.from({ length: config.maxRetries }).map((_, i) => (
                  <div
                    key={i}
                    className={`w-3 h-3 rounded-full ${
                      i < aftermath.retriesRemaining ? 'bg-yellow-500' : 'bg-gray-700'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>

          {aftermath.phase === 'playing' && (
            <>
              <p className="text-sm text-gray-300 mb-4 text-center">
                {config.instruction}
              </p>
              {aftermath.type === 'split' && <SplitGame />}
              {aftermath.type === 'float' && <FloatGame />}
              {aftermath.type === 'bite' && <BiteGame />}
            </>
          )}

          {aftermath.phase === 'success' && (
            <div className="text-center py-8">
              <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
              <h3 className="font-display text-xl text-green-400 mb-2">善后完成！</h3>
              <p className="text-sm text-gray-400 mb-6">
                事故已成功处理，宠物已送回。总损失：{aftermath.totalLoss} ⬡
              </p>
              <button
                onClick={completeAftermath}
                className="px-6 py-3 bg-green-600 hover:bg-green-500 text-white rounded-xl font-display tracking-wider transition-colors"
              >
                返回诊所
              </button>
            </div>
          )}

          {aftermath.phase === 'failed' && (
            <div className="text-center py-8">
              <XCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
              <h3 className="font-display text-xl text-red-400 mb-2">善后失败</h3>
              <p className="text-sm text-gray-400 mb-2">
                已用尽重试次数，总损失：{aftermath.totalLoss} ⬡
              </p>
              {diagnosisResult?.damagedEquipment && (
                <p className="text-xs text-orange-400 mb-6">
                  🔧 设备已损坏，回到诊所后需要维修
                </p>
              )}
              <button
                onClick={completeAftermath}
                className="px-6 py-3 bg-red-600 hover:bg-red-500 text-white rounded-xl font-display tracking-wider transition-colors"
              >
                返回诊所
              </button>
            </div>
          )}

          {aftermath.phase === 'playing' && aftermath.retriesRemaining > 0 && (
            <button
              onClick={retryAftermath}
              className="mt-4 w-full flex items-center justify-center gap-2 px-4 py-2 bg-gray-700/50 hover:bg-gray-700 text-gray-300 rounded-lg transition-colors text-sm"
            >
              <RotateCcw className="w-4 h-4" />
              重新开始（扣除 {config.failPenalty} ⬡）
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

function AftermathIntro({ onStart, onSkip }: { onStart: () => void; onSkip: () => void }) {
  const accidentType = useGameStore(s => s.accidentType)
  const diagnosisResult = useGameStore(s => s.diagnosisResult)

  if (!accidentType) return null

  const config = getAftermathConfig(accidentType)

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center" onClick={onSkip}>
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm accident-overlay-bg" />
      <div className="relative z-10 flex flex-col items-center" onClick={e => e.stopPropagation()}>
        <div className="mb-6">
          <AccidentAnimation type={accidentType} />
        </div>
        <div className="text-center max-w-md bg-gray-900/90 border border-red-900/50 rounded-2xl p-6">
          <div className="flex items-center justify-center gap-2 mb-3">
            <AlertTriangle className="w-6 h-6 text-red-500" />
            <h2 className="font-display text-2xl text-red-400 tracking-wider glitch-text">
              医疗事故
            </h2>
          </div>
          <p className="text-sm text-gray-300 mb-1">
            {diagnosisResult?.message}
          </p>
          {diagnosisResult?.damagedEquipment && (
            <p className="text-xs text-orange-400 mt-2">
              🔧 设备已损坏！
            </p>
          )}
          <p className="text-xs text-red-400 mt-2 mb-6">
            星币 {diagnosisResult?.coinsEarned} ⬡
          </p>

          <div className="bg-cyan-900/20 border border-cyan-800/30 rounded-xl p-4 mb-6">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-2xl">{config.emoji}</span>
              <h3 className="font-display text-cyan-300">{config.title}</h3>
            </div>
            <p className="text-xs text-gray-400 mb-2">{config.description}</p>
            <div className="flex items-center justify-between text-xs text-gray-500">
              <span>基础成本：{config.baseCost} ⬡</span>
              <span>失败惩罚：{config.failPenalty} ⬡</span>
              <span>重试：{config.maxRetries}次</span>
            </div>
          </div>

          <div className="flex gap-3">
            <button
              onClick={onSkip}
              className="flex-1 px-4 py-3 bg-gray-700 hover:bg-gray-600 text-gray-300 rounded-xl transition-colors text-sm"
            >
              跳过善后
            </button>
            <button
              onClick={onStart}
              className="flex-1 px-4 py-3 bg-cyan-600 hover:bg-cyan-500 text-white rounded-xl font-display tracking-wider transition-colors"
            >
              开始善后
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

function AccidentAnimation({ type }: { type: AccidentType }) {
  switch (type) {
    case 'split':
      return <SplitAnimation />
    case 'float':
      return <FloatAnimation />
    case 'bite':
      return <BiteAnimation />
  }
}

function SplitAnimation() {
  return (
    <div className="relative w-40 h-40">
      <div className="absolute inset-0 flex items-center justify-center accident-split-left">
        <span className="text-7xl">🟢</span>
      </div>
      <div className="absolute inset-0 flex items-center justify-center accident-split-right">
        <span className="text-7xl">🟢</span>
      </div>
      <div className="absolute inset-0 flex items-center justify-center accident-split-center">
        <span className="text-5xl">💥</span>
      </div>
    </div>
  )
}

function FloatAnimation() {
  return (
    <div className="relative w-40 h-40">
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 accident-float-up">
        <span className="text-7xl block">🟠</span>
      </div>
      <div className="absolute top-0 left-1/2 -translate-x-1/2">
        <span className="text-3xl block animate-pulse">☁️</span>
      </div>
      {[0, 1, 2].map(i => (
        <div
          key={i}
          className="absolute bottom-2 left-1/2 accident-bubble"
          style={{ animationDelay: `${i * 300}ms` }}
        >
          <span className="text-lg">💫</span>
        </div>
      ))}
    </div>
  )
}

function BiteAnimation() {
  return (
    <div className="relative w-48 h-40">
      <div className="absolute left-2 top-1/2 -translate-y-1/2 accident-bite-pet">
        <span className="text-6xl block">🟣</span>
      </div>
      <div className="absolute right-0 top-1/2 -translate-y-1/2">
        <div className="relative">
          <span className="text-5xl block">⚙️</span>
          <div className="absolute inset-0 flex items-center justify-center accident-bite-crack">
            <span className="text-2xl">💥</span>
          </div>
        </div>
      </div>
      <div className="absolute right-6 top-1/4 accident-bite-jaw">
        <span className="text-3xl">🦷</span>
      </div>
    </div>
  )
}

function SplitGame() {
  const aftermath = useGameStore(s => s.aftermath)
  const updateAftermathState = useGameStore(s => s.updateAftermathState)

  const handleCapture = useCallback((id: number) => {
    if (!aftermath.splitState) return

    const updatedBodies = aftermath.splitState.bodies.map(b =>
      b.id === id ? { ...b, captured: true } : b
    )

    const allCaptured = updatedBodies.every(b => b.captured)

    if (allCaptured) {
      updateAftermathState({ phase: 'success' })
    } else {
      updateAftermathState({
        splitState: { ...aftermath.splitState, bodies: updatedBodies },
      })
    }
  }, [aftermath.splitState, updateAftermathState])

  if (!aftermath.splitState) return null

  const capturedCount = aftermath.splitState.bodies.filter(b => b.captured).length
  const totalCount = aftermath.splitState.bodies.length

  return (
    <div>
      <div className="flex items-center justify-between mb-3 text-xs text-gray-400">
        <span>已收容：{capturedCount}/{totalCount}</span>
        <div className="w-32 h-2 bg-gray-700 rounded-full overflow-hidden">
          <div
            className="h-full bg-green-500 transition-all duration-300"
            style={{ width: `${(capturedCount / totalCount) * 100}%` }}
          />
        </div>
      </div>
      <div className="relative w-full h-64 bg-gray-800/50 rounded-xl overflow-hidden border border-gray-700/50">
        {aftermath.splitState.bodies.map(body => (
          <button
            key={body.id}
            onClick={() => handleCapture(body.id)}
            disabled={body.captured}
            className={`absolute w-12 h-12 flex items-center justify-center rounded-full transition-all duration-300 ${
              body.captured
                ? 'scale-0 opacity-0'
                : 'scale-100 opacity-100 hover:scale-110 cursor-pointer aftermath-split-body'
            }`}
            style={{
              left: `${body.x}%`,
              top: `${body.y}%`,
              transform: 'translate(-50%, -50%)',
            }}
          >
            <span className="text-3xl">🫧</span>
          </button>
        ))}
      </div>
    </div>
  )
}

function FloatGame() {
  const aftermath = useGameStore(s => s.aftermath)
  const updateAftermathState = useGameStore(s => s.updateAftermathState)
  const animationRef = useRef<number | null>(null)
  const directionRef = useRef(1)
  const [anchorY, setAnchorY] = useState(0)

  useEffect(() => {
    if (!aftermath.floatState || aftermath.phase !== 'playing') return

    let currentY = 0
    directionRef.current = 1

    const animate = () => {
      currentY += directionRef.current * 1.5

      if (currentY >= 100) {
        currentY = 100
        directionRef.current = -1
      } else if (currentY <= 0) {
        currentY = 0
        directionRef.current = 1
      }

      setAnchorY(currentY)
      animationRef.current = requestAnimationFrame(animate)
    }

    animationRef.current = requestAnimationFrame(animate)

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current)
      }
    }
  }, [aftermath.floatState, aftermath.phase])

  const handleClick = useCallback(() => {
    if (!aftermath.floatState) return

    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current)
    }

    const targetY = aftermath.floatState.targetY
    const tolerance = 8
    const inTargetZone = Math.abs(anchorY - targetY) <= tolerance

    if (inTargetZone) {
      updateAftermathState({
        floatState: { ...aftermath.floatState, anchorY, petY: targetY },
        phase: 'success',
      })
    } else {
      updateAftermathState({
        floatState: { ...aftermath.floatState, anchorY },
      })
      setTimeout(() => {
        const state = useGameStore.getState()
        if (state.aftermath.retriesRemaining <= 0) {
          updateAftermathState({ phase: 'failed' })
        }
      }, 500)
    }
  }, [aftermath.floatState, anchorY, updateAftermathState])

  if (!aftermath.floatState) return null

  const targetY = aftermath.floatState.targetY

  return (
    <div>
      <p className="text-xs text-cyan-400 text-center mb-3">
        点击使重力锚停在绿色区域！
      </p>
      <div
        className="relative w-full h-64 bg-gray-800/50 rounded-xl overflow-hidden border border-gray-700/50 cursor-pointer"
        onClick={handleClick}
      >
        <div
          className="absolute left-0 right-0 h-12 bg-green-500/20 border-y-2 border-green-500/50"
          style={{ top: `${targetY - 6}%` }}
        >
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-xs text-green-400 font-display">安全区</span>
          </div>
        </div>

        <div
          className="absolute left-0 right-0 h-1 bg-cyan-400 shadow-lg shadow-cyan-400/50 transition-all duration-75"
          style={{ top: `${anchorY}%` }}
        >
          <div className="absolute -top-3 left-1/2 -translate-x-1/2">
            <span className="text-xl">⚓</span>
          </div>
        </div>

        <div className="absolute top-4 left-1/2 -translate-x-1/2">
          <span className="text-4xl block aftermath-float-pet">🟠</span>
        </div>

        <div className="absolute bottom-3 left-0 right-0 text-center">
          <span className="text-xs text-gray-500">点击任意位置停止</span>
        </div>
      </div>
    </div>
  )
}

function BiteGame() {
  const aftermath = useGameStore(s => s.aftermath)
  const updateAftermathState = useGameStore(s => s.updateAftermathState)
  const [timeLeft, setTimeLeft] = useState(8)

  useEffect(() => {
    if (aftermath.phase !== 'playing') return

    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timer)
          const state = useGameStore.getState()
          if (state.aftermath.retriesRemaining <= 0) {
            updateAftermathState({ phase: 'failed' })
          }
          return 0
        }
        return prev - 1
      })
    }, 1000)

    return () => clearInterval(timer)
  }, [aftermath.phase, updateAftermathState])

  const handleDisinfect = useCallback((virusId: number) => {
    if (!aftermath.biteState) return

    const updatedViruses = aftermath.biteState.virusPositions.filter(v => v.id !== virusId)

    if (updatedViruses.length === 0) {
      updateAftermathState({
        biteState: {
          ...aftermath.biteState,
          virusPositions: [],
          equipmentSlots: aftermath.biteState.equipmentSlots.map(e => ({ ...e, disinfected: true })),
        },
        phase: 'success',
      })
    } else {
      updateAftermathState({
        biteState: {
          ...aftermath.biteState,
          virusPositions: updatedViruses,
        },
      })
    }
  }, [aftermath.biteState, updateAftermathState])

  if (!aftermath.biteState) return null

  const virusCount = aftermath.biteState.virusPositions.length

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs text-gray-400">剩余病毒：{virusCount}</span>
        <span className={`text-xs font-display ${timeLeft <= 3 ? 'text-red-400 animate-pulse' : 'text-cyan-400'}`}>
          ⏱ {timeLeft}s
        </span>
      </div>
      <div className="relative w-full h-64 bg-gray-800/50 rounded-xl overflow-hidden border border-gray-700/50">
        <div className="absolute inset-4 grid grid-cols-2 gap-3">
          {aftermath.biteState.equipmentSlots.map(slot => (
            <div
              key={slot.id}
              className={`flex items-center justify-center rounded-lg border-2 transition-all duration-300 ${
                slot.disinfected
                  ? 'bg-green-900/30 border-green-500/50'
                  : 'bg-gray-700/30 border-gray-600/50'
              }`}
            >
              <span className="text-2xl opacity-60">⚙️</span>
            </div>
          ))}
        </div>

        {aftermath.biteState.virusPositions.map(virus => (
          <button
            key={virus.id}
            onClick={() => handleDisinfect(virus.id)}
            className="absolute w-10 h-10 flex items-center justify-center cursor-pointer hover:scale-125 transition-transform aftermath-virus"
            style={{
              left: `${virus.x}%`,
              top: `${virus.y}%`,
              transform: 'translate(-50%, -50%)',
            }}
          >
            <span className="text-2xl">🦠</span>
          </button>
        ))}
      </div>
    </div>
  )
}
