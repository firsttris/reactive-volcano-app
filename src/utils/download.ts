/** Offers text as a file download */
export const downloadFile = (name: string, text: string, type: string) => {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([text], { type }));
  link.download = name;
  link.click();
  URL.revokeObjectURL(link.href);
};

export const downloadJson = (name: string, data: unknown) =>
  downloadFile(name, JSON.stringify(data, null, 2), "application/json");
