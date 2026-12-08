const fieldLimits = { purpose: 1000, recipient_name: 120, tone: 80 }

export function emailController(generateEmail) {
  return async (req, res) => {
    if (!req.is('application/json')) {
      return res.status(415).json({ error: 'Send Content-Type: application/json.' })
    }

    const input = {}
    const details = {}
    for (const [field, limit] of Object.entries(fieldLimits)) {
      const value = req.body?.[field]
      if (typeof value !== 'string' || !value.trim() || value.trim().length > limit) {
        details[field] = `Enter a string between 1 and ${limit} characters.`
      } else {
        input[field] = value.trim()
      }
    }
    if (Object.keys(details).length) {
      return res.status(400).json({ error: 'Invalid template fields.', details })
    }

    const email = await generateEmail(input)
    return res.json(email)
  }
}
