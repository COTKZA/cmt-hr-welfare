import { keepPreviousData, useMutation, useQuery } from "@tanstack/react-query";
import { uniformSurveysService } from "@/services/uniform-surveys.service";
import type { ListFilters } from "@/types/common";
import type {
  UniformResponseInput,
  UniformSurveyInput,
} from "@/types/uniform-surveys";

export function useUniformSurveys() {
  return useQuery({
    queryKey: ["uniform-surveys"],
    queryFn: uniformSurveysService.list,
  });
}

export function useUniformSurvey(id: number) {
  return useQuery({
    queryKey: ["uniform-surveys", id],
    queryFn: () => uniformSurveysService.get(id),
  });
}

export function useEligibleEmployees(id: number, filters: ListFilters) {
  return useQuery({
    queryKey: ["uniform-surveys", id, "employees", filters],
    queryFn: () => uniformSurveysService.listEmployees(id, filters),
    placeholderData: keepPreviousData,
  });
}

export function useUniformSummary(id: number) {
  return useQuery({
    queryKey: ["uniform-surveys", id, "summary"],
    queryFn: () => uniformSurveysService.summary(id),
  });
}

export function useUniformPrint(id: number, departmentId: number) {
  return useQuery({
    queryKey: ["uniform-surveys", id, "print", departmentId],
    queryFn: () => uniformSurveysService.print(id, departmentId),
  });
}

export function useSaveUniformSurvey(id?: number) {
  return useMutation({
    mutationFn: (input: UniformSurveyInput) =>
      id === undefined
        ? uniformSurveysService.create(input)
        : uniformSurveysService.update(id, input),
  });
}

export function useSaveUniformResponse(surveyId: number, employeeId: number) {
  return useMutation({
    mutationFn: (input: UniformResponseInput) =>
      uniformSurveysService.saveResponse(surveyId, employeeId, input),
  });
}

export function useDeleteUniformResponse(surveyId: number) {
  return useMutation({
    mutationFn: (employeeId: number) =>
      uniformSurveysService.removeResponse(surveyId, employeeId),
    meta: { success: "ลบเรียบร้อยแล้ว" },
  });
}

export function useReceiveUniform(surveyId: number, employeeId: number) {
  return useMutation({
    mutationFn: (signature: string) =>
      uniformSurveysService.receive(surveyId, employeeId, signature),
    meta: { success: "บันทึกการรับเสื้อแล้ว" },
  });
}
