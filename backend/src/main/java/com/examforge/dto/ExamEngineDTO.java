package com.examforge.dto;

public class ExamEngineDTO {

    public static class StartExamRequest {
        private Long examId;

        public Long getExamId() { return examId; }
        public void setExamId(Long examId) { this.examId = examId; }
    }

    public static class SubmitAnswerRequest {
        private Long attemptId;
        private Long questionId;
        private Long selectedOptionId;
        private String textAnswer;
        private Integer timeSpent;

        public Long getAttemptId() { return attemptId; }
        public void setAttemptId(Long attemptId) { this.attemptId = attemptId; }
        public Long getQuestionId() { return questionId; }
        public void setQuestionId(Long questionId) { this.questionId = questionId; }
        public Long getSelectedOptionId() { return selectedOptionId; }
        public void setSelectedOptionId(Long selectedOptionId) { this.selectedOptionId = selectedOptionId; }
        public String getTextAnswer() { return textAnswer; }
        public void setTextAnswer(String textAnswer) { this.textAnswer = textAnswer; }
        public Integer getTimeSpent() { return timeSpent; }
        public void setTimeSpent(Integer timeSpent) { this.timeSpent = timeSpent; }
    }

    public static class SubmitExamRequest {
        private Long attemptId;
        private Boolean isAutoSubmit;

        public Long getAttemptId() { return attemptId; }
        public void setAttemptId(Long attemptId) { this.attemptId = attemptId; }
        public Boolean getIsAutoSubmit() { return isAutoSubmit; }
        public void setIsAutoSubmit(Boolean isAutoSubmit) { this.isAutoSubmit = isAutoSubmit; }
    }

    public static class CodeSubmitRequest {
        private Long attemptId;
        private Long questionId;
        private String code;
        private String language;

        public Long getAttemptId() { return attemptId; }
        public void setAttemptId(Long attemptId) { this.attemptId = attemptId; }
        public Long getQuestionId() { return questionId; }
        public void setQuestionId(Long questionId) { this.questionId = questionId; }
        public String getCode() { return code; }
        public void setCode(String code) { this.code = code; }
        public String getLanguage() { return language; }
        public void setLanguage(String language) { this.language = language; }
    }

    public static class AntiCheatReport {
        private Long attemptId;
        private Integer tabSwitches;
        private String activity;

        public Long getAttemptId() { return attemptId; }
        public void setAttemptId(Long attemptId) { this.attemptId = attemptId; }
        public Integer getTabSwitches() { return tabSwitches; }
        public void setTabSwitches(Integer tabSwitches) { this.tabSwitches = tabSwitches; }
        public String getActivity() { return activity; }
        public void setActivity(String activity) { this.activity = activity; }
    }

    public static class VoiceTranscriptRequest {
        private Long attemptId;
        private Long questionId;
        private String transcript;
        private Double confidence;

        public Long getAttemptId() { return attemptId; }
        public void setAttemptId(Long attemptId) { this.attemptId = attemptId; }
        public Long getQuestionId() { return questionId; }
        public void setQuestionId(Long questionId) { this.questionId = questionId; }
        public String getTranscript() { return transcript; }
        public void setTranscript(String transcript) { this.transcript = transcript; }
        public Double getConfidence() { return confidence; }
        public void setConfidence(Double confidence) { this.confidence = confidence; }
    }
}
