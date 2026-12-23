import { defineAmbient } from 'astro-ambient-fx'
import lanterns from './src/effects/lanterns'

/** The seasonal calendar of an imaginary shop. */
export default defineAmbient({
  timezone: 'Europe/Bratislava',
  preview: true, // allows ?fxdate=2027-02-14
  effects: { lanterns },
  rules: [
    { effect: 'snow', from: '12-01', to: '01-06', pointer: 'repel', colors: ['#ffffff', '#93c5fd', '#60a5fa'] },
    { effect: 'fireworks', on: '12-31', priority: 10, stack: true },
    { effect: 'blizzard', from: '01-07', to: '01-31', pointer: 'repel' },
    { effect: 'hearts', from: '02-10', to: '02-15', pointer: 'follow' },
    {
      effect: 'rain',
      ranges: [
        ['03-01', '03-10'],
        ['11-10', '11-20'],
      ],
    },
    { effect: 'balloons', on: '03-15', pointer: 'repel' },
    { effect: 'easter', easter: [-2, 1] },
    { effect: 'petals', from: '04-10', to: '05-15', pointer: 'repel' },
    { effect: 'confetti', on: '2027-05-12', priority: 5 }, // one time only
    { effect: 'bubbles', from: '05-20', to: '06-10', pointer: 'repel' },
    { effect: 'lanterns', from: '06-15', to: '06-20' },
    { effect: 'fireflies', from: '06-21', to: '08-15', pointer: 'attract' },
    { effect: 'stars', from: '08-16', to: '09-10' },
    {
      effect: 'leaves',
      ranges: [
        ['09-22', '10-24'],
        ['11-01', '11-09'],
      ],
    },
    { effect: 'halloween', from: '10-25', to: '10-31', pointer: 'repel' },
  ],
})
