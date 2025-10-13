//src\components\landing\HowItWorksBlock.tsx

import { SquarePlus, BookOpen, TrendingUp } from "lucide-react";

export default function HowItWorksBlock() {
  const steps = [
    {
      title: "Create Deck",
      description: "Build your personalized flashcard deck",
      icon: <SquarePlus className="w-8 h-8 text-primary" />,
      step: "01",
    },
    {
      title: "Study & Review",
      description: "Practice with spaced repetition for better retention",
      icon: <BookOpen className="w-8 h-8 text-primary" />,
      step: "02",
    },
    {
      title: "Track Progress",
      description: "Monitor your learning journey and celebrate wins",
      icon: <TrendingUp className="w-8 h-8 text-primary" />,
      step: "03",
    },
  ];

  return (
    <div className="max-w-4xl mx-auto">
      <div className="text-center mb-16">
        <h2 className="text-4xl md:text-5xl font-bold text-base-content mb-4">
          How it works
        </h2>
      </div>

      <div className="grid md:grid-cols-3 gap-8">
        {steps.map((step, index) => (
          <div key={index} className="group h-full">
            <div className="card h-full bg-base-100 shadow-lg hover:shadow-xl transition-all duration-300 border border-base-300 hover:border-primary/20 group-hover:-translate-y-1">
              <div className="card-body p-8 text-center flex flex-col justify-between h-full">
                <div className="flex flex-col flex-grow">
                  {/* Step Number */}
                  <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                    <div className="bg-primary text-primary-content w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm">
                      {step.step}
                    </div>
                  </div>

                  {/* Icon */}
                  <div className="mb-6 mt-4">
                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary/10 group-hover:bg-primary/20 transition-colors duration-300">
                      {step.icon}
                    </div>
                  </div>

                  {/* Title */}
                  <h3 className="text-xl font-bold text-base-content mb-3">
                    {step.title}
                  </h3>

                  {/* Description */}
                  <p className="text-base-content/70 leading-relaxed flex-grow">
                    {step.description}
                  </p>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
