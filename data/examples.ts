// The WebP files include matching example parameters in their XMP data.
export const examples = [
  {
    id: "ronin",
    alt: "A wandering samurai in a red cloak above misty mountains at sunrise",
    prompt:
      "A lone samurai, flowing red cloak, misty mountains, Japanese ink wash, vermilion sun, cinematic light",
    model: "SDXL 1.0",
    seed: "284719305",
  },
  {
    id: "tide",
    alt: "A sailboat with orange sails in a curling indigo wave",
    prompt:
      "An orange sail against a towering indigo wave, sea mist, distant gulls, Japanese woodblock print",
    model: "DreamShaper XL",
    seed: "693048157",
  },
  {
    id: "orbit",
    alt: "An astronaut looking across a rocky landscape towards a ringed planet",
    prompt:
      "A lone astronaut, rose-colored ringed planet, floating rocks, layered mountains, retro sci-fi illustration",
    model: "Juggernaut XL",
    seed: "572836410",
  },
] as const;
export type Example = (typeof examples)[number];
