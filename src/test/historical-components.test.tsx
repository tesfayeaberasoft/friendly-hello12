import { fireEvent, render } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { CalendarSelector } from "@/features/historical-data/components/CalendarSelector";
import { HistoricalFilters } from "@/features/historical-data/components/HistoricalFilters";
import { HistoryDetail } from "@/features/historical-data/components/HistoryDetail";

 describe("historical shared controls", () => {
  it("emits search changes without discarding the selected calendar", () => {
    const onChange = vi.fn();
    const { getByRole } = render(<HistoricalFilters value={{ calendar: "gregorian" }} onChange={onChange} calendar="gregorian" years={[2017, 2018]} fields={["academicYear"]} />);
    fireEvent.change(getByRole("textbox"), { target: { value: "ST-2018" } });
    expect(onChange).toHaveBeenCalledWith({ calendar: "gregorian", query: "ST-2018" });
  });

  it("clears filters but retains the Gregorian selection", () => {
    const onChange = vi.fn();
    const { getByRole } = render(<HistoricalFilters value={{ calendar: "gregorian", query: "student", academicYear: 2018 }} onChange={onChange} calendar="gregorian" years={[2018]} fields={["academicYear"]} />);
    fireEvent.click(getByRole("button"));
    expect(onChange).toHaveBeenCalledWith({ calendar: "gregorian" });
  });

  it("switches calendar using the selected radio control", () => {
    const onChange = vi.fn();
    const { getAllByRole } = render(<CalendarSelector value="ethiopian" onChange={onChange} />);
    fireEvent.click(getAllByRole("radio")[1]!);
    expect(onChange).toHaveBeenCalledWith("gregorian");
  });

  it("closes a historical detail through its footer action", () => {
    const onClose = vi.fn();
    const { getAllByRole } = render(<HistoryDetail open title="Detail" onClose={onClose}><p>Body</p></HistoryDetail>);
    const buttons = getAllByRole("button");
    fireEvent.click(buttons.at(-1)!);
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
