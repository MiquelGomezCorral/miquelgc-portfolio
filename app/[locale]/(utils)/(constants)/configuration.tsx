class Configuration {
  constructor(
    // =============== General ===============
    public version = "1.7.3",
    public siteUrl = "https://miquelgc.net",

    public debounceTime = 300, // ms
    public debounceTimeShort = 100, // ms
    public shakingTime = 300, // ms

    // =============== General ===============
    public portraitSrc = "/assets/miquel/Yo-edited.webp",
    public linkedinBannerSrc = "/assets/miquel/monkey.webp", // LinkedIn gives no banner to fetch: a saved copy
    public numProjectsLanding = 5,
    public projectOtherTag = "other" as const,
    public projectInteractiveTag = "interactive" as const,
    public projectTags = ["class", "other", "competition", "interactive"] as const,
    public projectSearchScores = {
      titleSame: 10,
      titleOther: 5,
      keywordSame: 10,
      keywordOther: 5,
      techOrCategory: 3,
      descriptionSame: 2,
      descriptionOther: 1,
    } as const,
    public searchStopWords = [
      "a", "an", "and", "are", "as", "at", "be", "by", "for", "from", "in", "is", "it", "of", "on", "or", "the", "to", "with",
      "de", "del", "el", "en", "es", "la", "las", "los", "o", "para", "por", "que", "se", "un", "una", "y",
    ],
    public projectFuzzyWeight = 0.1,
    public projectFuzzyDistance = 1,
    public currentDateWords = ["present", "actualidad"] as const,

    // =============== String art ===============
    public cigaretteTime = 30, //Num s / 4 for some reason, 120/4 = 30
    public cigaretteMaxHeight = 230,

    public slowSmokeParticles = 3,
    public fastSmokeParticles = 10,

    // =============== String art ===============
    public defaultImages = [
      "/assets/projects/Noether.webp",
      "/assets/projects/Einstein.webp",
      "/assets/projects/Skull.webp",
      "/assets/projects/Leon.webp",
    ],
    public imageSize = 1900,
    public imageConstrast = 100, //100% is base
    public zoomSmoothFactor = 0.1,
    public maxZoom = 10,

    public numPins   = 450,
    public maxLines  = 3500,
    public lineWidth = 15,
    public firstPin  = 0, // //Math.floor(Math.random() * numPins)

    // Limits
    public pinLimits       = [2, 1000] as const, 
    public linesLimits     = [1, undefined] as const, 
    public lineWidthLimits = [1, 100] as const, 
    public constrastLimits = [1, undefined] as const, 

    public margin = 0,   // Margin with the canvas border  
    public radius = 300, // Circle radius

    public neighbourtMaring    = 5,
    public lastNUsedPinsMargin = 10,
    public updateEveryNPins    = 20,

    // =============== Physics balls ===============
    public physicsBallsCreateEvent = "physics-ball:create",
    public physicsBallsPointerRadius = 150,
    public physicsBallsCount = 0,
    public physicsBallsGravity = 0.5,
    public physicsBallsDrag = 0.99,
    public physicsBallsBounce = 0.8,
    public physicsBallsCollisionRestitution = 0.95,
    public physicsBallsSubsteps = 8,  // Small steps per frame. With fewer, big piles sink into themselves
    public physicsBallsPushSpeed = 4, // Top speed two overlapping balls gain per small step. Higher: firmer piles, clicks burst harder
    public physicsBallsKickWindow = 160,
    public physicsBallsMinImpulse = 2.5,
    public physicsBallsImpulseMultiplier = 1.15,
    public physicsBallsShadowBlur = 10,
    public physicsBallsBorderWidth = 2,
    public physicsBallsLifetime = 20000,
    public physicsBallsRadiusLimits = [10, 20] as const,
    public physicsBallsSpeedLimits = [1.7, 2.4] as const,
    public physicsBallsSpawnAttempts = 80,
    public physicsBallsPalette = [
      154,
      228,
      304,
      92,
      18,
      258,
    ] as const,
    public physicsBallsScalingMin = 20,
    public physicsBallsScaling = 10,
  ) {}
}



const CONFIG = new Configuration()
export default CONFIG
