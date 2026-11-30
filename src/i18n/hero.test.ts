import { describe, expect, it } from "vitest";
import { ru } from "./ru";
import { en } from "./en";

describe("overview cleanup banner copy", () => {
  it("agrees in number in Russian", () => {
    expect(ru.overview.heroTitle(1)).toBe("1 карточка ещё лежит кучей");
    expect(ru.overview.heroTitle(2)).toBe("2 карточки ещё лежат кучей");
    expect(ru.overview.heroTitle(5)).toBe("5 карточек ещё лежат кучей");
    expect(ru.overview.heroTitle(21)).toBe("21 карточка ещё лежит кучей");
  });
  it("agrees in number in English", () => {
    expect(en.overview.heroTitle(1)).toBe("1 card is still in a heap");
    expect(en.overview.heroTitle(72)).toBe("72 cards are still in a heap");
  });
  it("uses the approved line and button", () => {
    expect(ru.overview.heroText).toBe("Kipple сложит их в кучи, а ты решишь по каждой одним кликом.");
    expect(ru.overview.heroAction).toBe("Начать уборку");
    expect(en.overview.heroText).toBe("Kipple groups them into piles. You decide each pile in one click.");
    expect(en.overview.heroAction).toBe("Start cleanup");
  });
});
