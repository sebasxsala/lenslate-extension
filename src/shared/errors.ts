export class LenslateError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "LenslateError";
  }
}

export class SelectionCancelledError extends LenslateError {
  constructor() {
    super("Selection cancelled.");
    this.name = "SelectionCancelledError";
  }
}
