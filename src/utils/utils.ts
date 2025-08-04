export const logText = (...args: any[]) => {
  const currentDate = new Date();
  console.log(currentDate.toLocaleString(), args);
};

export const capitalizeFirstLetter = (str: string) => {
  if (!str) return ''; // Handle empty string or null input
  return str.charAt(0).toUpperCase() + str.slice(1);
}