interface CheckoutStepsProps {
  currentStep: number;
}

export default function CheckoutSteps({ currentStep }: CheckoutStepsProps) {
  const steps = [
    { number: 1, label: 'Details' },
    { number: 2, label: 'Shipping' },
    { number: 3, label: 'Payment' },
  ];

  return (
    <div className="flex items-center justify-center gap-2 sm:gap-4 mb-8 md:mb-10">
      {steps.map((step, index) => (
        <div key={step.number} className="flex items-center gap-2 sm:gap-4">
          <div className="flex flex-col items-center gap-1.5">
            <div
              className={`w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center text-[11px] tracking-[0.12em] font-medium transition-colors ${
                currentStep >= step.number
                  ? 'bg-brand-burgundy text-brand-cream'
                  : 'bg-brand-latte text-brand-plum/40 border border-brand-burgundy/15'
              }`}
            >
              {step.number}
            </div>
            <span
              className={`text-[10px] uppercase tracking-[0.16em] ${
                currentStep >= step.number ? 'text-brand-burgundy' : 'text-brand-plum/40'
              }`}
            >
              {step.label}
            </span>
          </div>
          {index < steps.length - 1 && (
            <div
              className={`hidden sm:block w-10 md:w-16 h-px mb-5 ${
                currentStep > step.number ? 'bg-brand-burgundy' : 'bg-brand-burgundy/15'
              }`}
            />
          )}
        </div>
      ))}
    </div>
  );
}
