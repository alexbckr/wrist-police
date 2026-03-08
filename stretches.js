export const STRETCHES = [
  {
    id: "wrist-flexor",
    name: "Wrist flexor stretch",
    area: "wrist",
    duration: "20 seconds each side",
    notification: "Wrist flexor stretch. Palm up, pull fingers down. 20 sec each side.",
    why: "This opens the underside of the forearm after a lot of typing and mousing.",
    steps: [
      "Hold one arm straight in front of you with the palm facing up.",
      "Use the other hand to gently pull the fingers down toward the floor.",
      "Keep the elbow straight and breathe for 20 seconds, then switch sides."
    ]
  },
  {
    id: "wrist-extensor",
    name: "Wrist extensor stretch",
    area: "forearm",
    duration: "20 seconds each side",
    notification: "Wrist extensor stretch. Palm down, pull hand inward. 20 sec each side.",
    why: "This unloads the top of the forearm where mouse tension likes to camp out.",
    steps: [
      "Hold one arm straight in front of you with the palm facing down.",
      "Use the other hand to gently pull the hand downward and inward.",
      "Hold for 20 seconds, then switch sides."
    ]
  },
  {
    id: "finger-glides",
    name: "Finger glides",
    area: "fingers",
    duration: "5 slow reps",
    notification: "Finger glides. Straight hand -> hook -> fist. 5 slow reps.",
    why: "This moves the fingers through their full range instead of leaving them parked on the keyboard.",
    steps: [
      "Start with fingers straight.",
      "Move to a hook fist, then a full fist, then a straight fist.",
      "Return to straight fingers. Move slowly through all 3 shapes for 5 reps."
    ]
  },
  {
    id: "median-nerve-glide",
    name: "Median nerve glide",
    area: "nerve glide",
    duration: "5 gentle reps each side",
    notification: "Median nerve glide. Arm out, palm up, then straighten gently. 5 reps.",
    why: "This gives the nerve some motion without asking for a dramatic stretch.",
    steps: [
      "Bring one arm out to the side with the elbow bent and palm facing up.",
      "Slowly straighten the elbow while extending the wrist and fingers.",
      "Back off if you feel sharp tingling. Do 5 gentle reps, then switch sides."
    ]
  },
  {
    id: "forearm-rotation",
    name: "Forearm rotation",
    area: "forearm",
    duration: "8 reps each side",
    notification: "Forearm rotation. Elbow at side, turn palm up then down. 8 reps.",
    why: "This wakes up pronation and supination after holding one static mouse posture too long.",
    steps: [
      "Bend your elbow to 90 degrees at your side.",
      "Slowly rotate the palm up, then palm down.",
      "Move through a comfortable range for 8 reps per side."
    ]
  },
  {
    id: "finger-extension",
    name: "Finger extension stretch",
    area: "fingers",
    duration: "15 seconds each hand",
    notification: "Finger extension stretch. Spread fingers and guide them back. 15 sec each hand.",
    why: "This counters the permanent keyboard curl.",
    steps: [
      "Spread your fingers wide.",
      "Use the other hand to gently guide the fingers back a little farther.",
      "Hold 15 seconds, then switch hands."
    ]
  },
  {
    id: "shoulder-rolls",
    name: "Shoulder rolls",
    area: "shoulders",
    duration: "10 reps",
    notification: "Shoulder rolls. Up, back, down. 10 reps.",
    why: "Your wrists are rarely the only problem. Start higher up the chain.",
    steps: [
      "Lift the shoulders up toward the ears.",
      "Roll them back and down in a slow circle.",
      "Repeat for 10 reps, then reverse for 10 more if you want."
    ]
  },
  {
    id: "desk-chest-opener",
    name: "Desk chest opener",
    area: "chest",
    duration: "20 seconds",
    notification: "Desk chest opener. Clasp hands behind you and lift gently. 20 sec.",
    why: "This opens the chest and shoulders without leaving your chair or desk.",
    steps: [
      "Sit or stand tall at your desk.",
      "Clasp your hands behind your back or grab the sides of your chair.",
      "Gently lift the chest and draw the shoulders back for 20 seconds."
    ]
  }
];

export const ROUTINES = [
  {
    id: "morning-rounds",
    name: "Morning rounds",
    duration: "4 minutes",
    notification: "Morning rounds. Full reset. 4 minutes.",
    summary: "Start the day less crumpled, without leaving your desk.",
    steps: [
      "Shoulder rolls: 10 reps",
      "Forearm rotation: 8 reps each side",
      "Finger glides: 5 slow reps",
      "Wrist flexor stretch: 20 seconds each side",
      "Desk chest opener: 20 seconds"
    ]
  },
  {
    id: "night-report",
    name: "Night report",
    duration: "4 minutes",
    notification: "Night report. Recovery routine. 4 minutes.",
    summary: "Log off in something other than claw mode.",
    steps: [
      "Wrist extensor stretch: 20 seconds each side",
      "Wrist flexor stretch: 20 seconds each side",
      "Finger extension stretch: 15 seconds each hand",
      "Median nerve glide: 5 gentle reps each side",
      "Desk chest opener: 20 seconds"
    ]
  }
];

export function getStretchById(id) {
  return STRETCHES.find((stretch) => stretch.id === id) ?? null;
}

export function getRoutineById(id) {
  return ROUTINES.find((routine) => routine.id === id) ?? null;
}

export function pickNextStretch(excludedId = null) {
  const pool = STRETCHES.filter((stretch) => stretch.id !== excludedId);
  const source = pool.length > 0 ? pool : STRETCHES;
  return source[Math.floor(Math.random() * source.length)];
}
