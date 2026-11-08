export const displayValue = (value) => {
  if (!value || value.toLowerCase() === 'unknown') return 'Não informado'
  return value
}

export const statusLabel = (value) => ({ Alive: 'Vivo', Dead: 'Morto', unknown: 'Desconhecido' }[value] || value)

export const genderLabel = (value) => ({
  Male: 'Masculino',
  Female: 'Feminino',
  Genderless: 'Sem gênero',
  unknown: 'Não informado',
}[value] || displayValue(value))

export const speciesLabel = (value) => ({
  Human: 'Humano',
  Alien: 'Alienígena',
  Humanoid: 'Humanoide',
  Robot: 'Robô',
  Animal: 'Animal',
  'Mythological Creature': 'Criatura mitológica',
  Disease: 'Doença',
  Cronenberg: 'Cronenberg',
  unknown: 'Não informado',
}[value] || displayValue(value))

export const formatAirDate = (value) => {
  const months = {
    January: 'janeiro', February: 'fevereiro', March: 'março', April: 'abril',
    May: 'maio', June: 'junho', July: 'julho', August: 'agosto',
    September: 'setembro', October: 'outubro', November: 'novembro', December: 'dezembro',
  }
  const match = typeof value === 'string' ? value.match(/^(\w+) (\d{1,2}), (\d{4})$/) : null
  if (!match || !months[match[1]]) return displayValue(value)
  return `${match[2].padStart(2, '0')} de ${months[match[1]]} de ${match[3]}`
}

export const normalizeText = (value) => value.trim().normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
