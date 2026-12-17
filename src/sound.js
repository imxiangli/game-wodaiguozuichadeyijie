export function sounds(note) {
  let ctx,
    stream,
    mic,
    processor,
    session = 0,
    bufferTime = 0
  const api = {
    mute: false,
    live: false,
    init() {
      if (!ctx) ctx = new AudioContext()
      if (ctx.state === 'suspended') ctx.resume()
    },
    play(key = 'tap') {
      if (!ctx || api.mute) return
      const notes = {
        tap: [470],
        open: [323, 485],
        hit: [743, 405],
        bad: [212, 126],
        score: [570, 830, 1070],
        bell: [822, 623, 695, 478],
        laugh: [544, 442, 550, 467],
        catch: [378, 495],
        whoosh: [328, 180],
      }[key] || [510]
      notes.forEach((n, i) => {
        const osc = ctx.createOscillator(),
          gain = ctx.createGain(),
          time = ctx.currentTime + i * (key === 'bell' ? 0.23 : 0.078),
          length = key === 'bell' ? 0.65 : 0.15
        osc.type = key === 'bad' ? 'triangle' : 'sine'
        osc.frequency.value = n
        if (key === 'whoosh') osc.frequency.exponentialRampToValueAtTime(90, time + 0.12)
        gain.gain.setValueAtTime(0.0001, time)
        gain.gain.linearRampToValueAtTime(0.076, time + 0.012)
        gain.gain.exponentialRampToValueAtTime(0.0001, time + length)
        osc.connect(gain)
        gain.connect(ctx.destination)
        osc.start(time)
        osc.stop(time + length)
      })
    },
    off() {
      session++
      stream?.getTracks().forEach((t) => t.stop())
      mic?.disconnect()
      processor?.disconnect()
      api.live = false
    },
    async toggle(socket) {
      if (api.live) {
        api.off()
        return
      }
      if (!socket) return note('麦克风仅在联机对局中使用')
      if (!navigator.mediaDevices?.getUserMedia) return note('使用语音需要 HTTPS 或 localhost')
      try {
        const attempt = ++session
        const input = await navigator.mediaDevices.getUserMedia({
          audio: { echoCancellation: true, noiseSuppression: true },
        })
        if (socket.readyState !== 1 || attempt !== session) {
          input.getTracks().forEach((track) => track.stop())
          return
        }
        stream = input
        mic = ctx.createMediaStreamSource(stream)
        processor = ctx.createScriptProcessor(2048, 1, 1)
        processor.onaudioprocess = (e) => {
          if (socket.readyState !== 1 || !api.live) return
          const a = e.inputBuffer.getChannelData(0),
            rate = ctx.sampleRate / 12000
          const packet = new Int16Array(Math.floor(a.length / rate))
          for (let i = 0; i < packet.length; i++)
            packet[i] = Math.max(-1, Math.min(1, a[Math.floor(i * rate)])) * 32767
          socket.send(packet)
        }
        mic.connect(processor)
        processor.connect(ctx.destination)
        api.live = true
      } catch {
        api.off()
        note('无法开启麦克风，请检查浏览器权限')
      }
    },
    voice(data) {
      if (api.mute || !ctx) return
      const a = new Int16Array(data),
        b = ctx.createBuffer(1, a.length, 12000),
        v = b.getChannelData(0)
      for (let i = 0; i < v.length; i++) v[i] = a[i] / 32768
      const src = ctx.createBufferSource()
      src.buffer = b
      src.connect(ctx.destination)
      if (bufferTime - ctx.currentTime > 0.36) bufferTime = ctx.currentTime
      src.start((bufferTime = Math.max(ctx.currentTime, bufferTime)))
      bufferTime += b.duration
    },
  }
  return api
}
