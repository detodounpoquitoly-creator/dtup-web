// Solo lo que usa la lectura: Buffer.from(bytes).toString("base64").
export const Buffer = {
  from(bytes: Uint8Array) {
    return { toString(enc: string) {
      if (enc !== "base64") throw new Error("Buffer shim: solo base64");
      let s = ""; const n = 0x8000;
      for (let i = 0; i < bytes.length; i += n) s += String.fromCharCode.apply(null, Array.from(bytes.subarray(i, i + n)));
      return btoa(s);
    } };
  },
};
