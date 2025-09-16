

export default async function fetchModalidad(){
      const res = await fetch("http://localhost:5000/modalidad");
      const data = await res.json();

      
      return data;
        

}