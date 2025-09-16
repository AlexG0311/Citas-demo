export const Scorecard = () => {

const cardsData = [
  {
    title: "Servicios",
    score: 8,
    maxScore: 10,
    description: "Número de servicios disponibles",
    },
    {
    title: "Personal",
    score: 15,
    maxScore: 20,
    description: "Número de empleados registrados",
    },
    {
    title: "Citas",
    score: 30,
    maxScore: 50,
    description: "Citas programadas este mes",
    },
    {
    title: "Sedes",
    score: 5,
    maxScore: 10,
    description: "Número de sedes activas",
    },
];

  return (
<>
 {cardsData.map((card, index) => (

  <div key={index} className="bg-white dark:bg-[#1c1d1e]  border border-white/10 shadow-md rounded-lg p-6 w-full max-w-sm mx-auto grid grid-cols-1  gap-4 mt-6">
      <h2 className="text-xl font-semibold mb-4 text-gray-800 dark:text-gray-200">{card.title}</h2>
      <div className="text-3xl font-bold text-blue-600 dark:text-blue-400 mb-2">
        {card.score} / {card.maxScore}
      </div>
      <p className="text-gray-600 dark:text-gray-400">{card.description}</p>
        
       
    </div>
   ))}  
   </>
  );
}