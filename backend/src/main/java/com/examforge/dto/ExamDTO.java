package com.examforge.dto;

import java.util.List;

public class ExamDTO {

    public static class CreateExamRequest {
        private String title;
        private String description;
        private Integer duration;
        private Integer totalMarks;
        private Boolean isAdaptive;
        private String startTime;
        private String endTime;
        private List<SyllabusItem> syllabus;
        private String targetSection;
        private String targetSemester;
        private String targetBranch;

        public String getTitle() { return title; }
        public void setTitle(String title) { this.title = title; }
        public String getDescription() { return description; }
        public void setDescription(String description) { this.description = description; }
        public Integer getDuration() { return duration; }
        public void setDuration(Integer duration) { this.duration = duration; }
        public Integer getTotalMarks() { return totalMarks; }
        public void setTotalMarks(Integer totalMarks) { this.totalMarks = totalMarks; }
        public Boolean getIsAdaptive() { return isAdaptive; }
        public void setIsAdaptive(Boolean isAdaptive) { this.isAdaptive = isAdaptive; }
        public String getStartTime() { return startTime; }
        public void setStartTime(String startTime) { this.startTime = startTime; }
        public String getEndTime() { return endTime; }
        public void setEndTime(String endTime) { this.endTime = endTime; }
        public List<SyllabusItem> getSyllabus() { return syllabus; }
        public void setSyllabus(List<SyllabusItem> syllabus) { this.syllabus = syllabus; }
        public String getTargetSection() { return targetSection; }
        public void setTargetSection(String s) { this.targetSection = s; }
        public String getTargetSemester() { return targetSemester; }
        public void setTargetSemester(String s) { this.targetSemester = s; }
        public String getTargetBranch() { return targetBranch; }
        public void setTargetBranch(String b) { this.targetBranch = b; }
    }

    public static class SyllabusItem {
        private String topic;
        private String description;

        public String getTopic() { return topic; }
        public void setTopic(String topic) { this.topic = topic; }
        public String getDescription() { return description; }
        public void setDescription(String description) { this.description = description; }
    }

    public static class ExamResponse {
        private Long id;
        private String title;
        private String description;
        private Integer duration;
        private Integer totalMarks;
        private String status;
        private Boolean isAdaptive;
        private Integer questionCount;
        private String createdBy;
        private String startTime;
        private String endTime;
        private String createdAt;
        private String targetSection;
        private String targetSemester;
        private String targetBranch;

        // Getters and Setters
        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public String getTitle() { return title; }
        public void setTitle(String title) { this.title = title; }
        public String getDescription() { return description; }
        public void setDescription(String description) { this.description = description; }
        public Integer getDuration() { return duration; }
        public void setDuration(Integer duration) { this.duration = duration; }
        public Integer getTotalMarks() { return totalMarks; }
        public void setTotalMarks(Integer totalMarks) { this.totalMarks = totalMarks; }
        public String getStatus() { return status; }
        public void setStatus(String status) { this.status = status; }
        public Boolean getIsAdaptive() { return isAdaptive; }
        public void setIsAdaptive(Boolean isAdaptive) { this.isAdaptive = isAdaptive; }
        public Integer getQuestionCount() { return questionCount; }
        public void setQuestionCount(Integer questionCount) { this.questionCount = questionCount; }
        public String getCreatedBy() { return createdBy; }
        public void setCreatedBy(String createdBy) { this.createdBy = createdBy; }
        public String getStartTime() { return startTime; }
        public void setStartTime(String startTime) { this.startTime = startTime; }
        public String getEndTime() { return endTime; }
        public void setEndTime(String endTime) { this.endTime = endTime; }
        public String getCreatedAt() { return createdAt; }
        public void setCreatedAt(String createdAt) { this.createdAt = createdAt; }
        public String getTargetSection() { return targetSection; }
        public void setTargetSection(String s) { this.targetSection = s; }
        public String getTargetSemester() { return targetSemester; }
        public void setTargetSemester(String s) { this.targetSemester = s; }
        public String getTargetBranch() { return targetBranch; }
        public void setTargetBranch(String b) { this.targetBranch = b; }
    }
}
