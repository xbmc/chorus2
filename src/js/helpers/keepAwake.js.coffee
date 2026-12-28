helpers.keepAwake = do ->
  enabled = false
  instance = null
  originalEnable = null
  pending = null
  listening = false
  reported = false

  pollsNotExhausted = -> (not Kodi.kodiPolling? or Kodi.kodiPolling.failures < 2)

  connected = pollsNotExhausted()
  events = ['pointerdown', 'touchstart', 'mousedown', 'keydown', 'click']

  isEnabledAndConnected = -> enabled and connected
  canActivate = -> isEnabledAndConnected() and not document.hidden

  listen = ->
    return if listening
    listening = true
    events.forEach (event) -> window.addEventListener event, activate, true

  unlisten = ->
    return unless listening
    listening = false
    events.forEach (event) -> window.removeEventListener event, activate, true

  reportError = (error) ->
    console.error 'Failed to keep the display awake', error
    return unless isEnabledAndConnected()
    unless reported
      reported = true
      Kodi.execute 'notification:show', tr("Unable to keep the display awake. Tap or click to retry.")

  disable = ->
    return unless instance?
    fallbackActive = instance.isEnabled and not instance._wakeLock?
    instance.disable()
    console.debug '[keep-awake] disabled' if fallbackActive

  setConnected = (value) ->
    value = value is true
    return if value is connected
    connected = value
    if connected
      console.debug '[keep-awake] server reachable'
      if enabled
        activate()
    else
      console.debug '[keep-awake] server unavailable'
      disable()

  acquire = ->
    return Promise.resolve() unless canActivate()
    return pending if pending?
    if instance._wakeLock? and not instance._wakeLock.released
      return Promise.resolve()
    try
      pending = originalEnable().then ->
        console.debug '[keep-awake] enabled'
        if instance._wakeLock?
          instance._wakeLock.addEventListener 'release', ->
            console.debug '[keep-awake] disabled'
        unless canActivate()
          disable()
        else
          reported = false
      .catch (error) ->
        reportError error
      .then ->
        pending = null
    catch error
      reportError error
      return Promise.resolve()
    pending

  activate = ->
    return unless canActivate()
    unless instance?
      try
        instance = new NoSleep()
        # https://github.com/richtr/NoSleep.js/issues/145
        instance.noSleepVideo.muted = true if instance.noSleepVideo?
        originalEnable = instance.enable.bind(instance)
        # Route NoSleep's automatic visibility/fullscreen retries through our lifecycle checks.
        instance.enable = acquire
      catch error
        reportError error
        return
    return if pending?
    return if instance.isEnabled and (not instance._wakeLock? or not instance._wakeLock.released)
    acquire()

  document.addEventListener 'visibilitychange', ->
    activate()

  Kodi.vent.on "polling:update", ->
    setConnected pollsNotExhausted()

  configure: (value) ->
    value = value is true
    return if value is enabled
    enabled = value
    reported = false
    if enabled
      listen()
      activate()
    else
      unlisten()
      disable()

  activate: activate
