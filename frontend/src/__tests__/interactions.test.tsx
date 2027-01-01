import "@testing-library/jest-dom";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import Background3D from "../components/Background3D";
import ConfirmDialog from "../components/ConfirmDialog";
import Welcome from "../pages/Welcome";

function movePointer(pointerType: string) {
  const event = new MouseEvent("pointermove", { clientX: 10, clientY: 10 });
  Object.defineProperty(event, "pointerType", { value: pointerType });
  fireEvent(window, event);
}

test("welcome page and background react to the mouse only", () => {
  const { container } = render(
    <MemoryRouter>
      <Background3D />
      <Welcome />
    </MemoryRouter>,
  );
  const background = container.querySelector<HTMLElement>(".bg3d");
  movePointer("touch");
  expect(background?.style.getPropertyValue("--mx")).toBe("");
  movePointer("mouse");
  expect(background?.style.getPropertyValue("--mx")).not.toBe("");
  expect(screen.getByText("Get Started")).toBeInTheDocument();
});

test("confirm dialog cancels when the backdrop is clicked", () => {
  const onCancel = jest.fn();
  const { container } = render(
    <ConfirmDialog isOpen title="Delete" message="Sure?" onCancel={onCancel} onConfirm={jest.fn()} />,
  );
  fireEvent.click(container.querySelector(".dialog-scrim")!);
  expect(onCancel).toHaveBeenCalled();
});
