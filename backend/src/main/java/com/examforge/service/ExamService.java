package com.examforge.service;

import com.examforge.dto.ExamDTO;
import com.examforge.entity.*;
import com.examforge.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class ExamService {

    @Autowired
    private ExamRepository examRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private QuestionRepository questionRepository;

    @Autowired
    private SyllabusRepository syllabusRepository;

    @Transactional
    public ExamDTO.ExamResponse createExam(ExamDTO.CreateExamRequest request, String adminEmail) {
        User admin = userRepository.findByEmail(adminEmail)
                .orElseThrow(() -> new RuntimeException("Admin not found"));

        Exam exam = new Exam();
        exam.setTitle(request.getTitle());
        exam.setDescription(request.getDescription());
        exam.setDuration(request.getDuration());
        exam.setTotalMarks(request.getTotalMarks());
        exam.setIsAdaptive(request.getIsAdaptive() != null ? request.getIsAdaptive() : false);
        exam.setCreatedBy(admin);
        exam.setStatus(Exam.ExamStatus.DRAFT);
        exam.setTargetSection(request.getTargetSection());
        exam.setTargetSemester(request.getTargetSemester());
        exam.setTargetBranch(request.getTargetBranch());

        if (request.getStartTime() != null) {
            exam.setStartTime(LocalDateTime.parse(request.getStartTime()));
        }
        if (request.getEndTime() != null) {
            exam.setEndTime(LocalDateTime.parse(request.getEndTime()));
        }

        exam = examRepository.save(exam);

        if (request.getSyllabus() != null) {
            for (ExamDTO.SyllabusItem item : request.getSyllabus()) {
                Syllabus syllabus = new Syllabus(exam, item.getTopic(), item.getDescription());
                syllabusRepository.save(syllabus);
            }
        }

        return toExamResponse(exam);
    }

    public List<ExamDTO.ExamResponse> getAllExams() {
        return examRepository.findAll().stream()
                .map(this::toExamResponse)
                .collect(Collectors.toList());
    }

    public List<ExamDTO.ExamResponse> getPublishedExams() {
        return examRepository.findByStatus(Exam.ExamStatus.PUBLISHED).stream()
                .map(this::toExamResponse)
                .collect(Collectors.toList());
    }

    /** Only return exams matching the student's section/semester/branch (null fields = wildcard). */
    public List<ExamDTO.ExamResponse> getExamsForStudent(String studentEmail) {
        User student = userRepository.findByEmail(studentEmail)
                .orElseThrow(() -> new RuntimeException("Student not found"));
        return examRepository.findByStatus(Exam.ExamStatus.PUBLISHED).stream()
                .filter(e -> {
                    boolean sectionOk   = e.getTargetSection()   == null || e.getTargetSection().isBlank()   || e.getTargetSection().equalsIgnoreCase(student.getSection());
                    boolean semesterOk  = e.getTargetSemester()  == null || e.getTargetSemester().isBlank()  || e.getTargetSemester().equalsIgnoreCase(student.getSemester());
                    boolean branchOk    = e.getTargetBranch()    == null || e.getTargetBranch().isBlank()    || e.getTargetBranch().equalsIgnoreCase(student.getBranch());
                    return sectionOk && semesterOk && branchOk;
                })
                .map(this::toExamResponse)
                .collect(Collectors.toList());
    }

    public ExamDTO.ExamResponse getExamById(Long id) {
        Exam exam = examRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Exam not found"));
        return toExamResponse(exam);
    }

    @Autowired
    private NotificationService notificationService;

    @Transactional
    public ExamDTO.ExamResponse publishExam(Long id) {
        Exam exam = examRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Exam not found"));
        exam.setStatus(Exam.ExamStatus.PUBLISHED);
        exam = examRepository.save(exam);

        // Notify targeted students
        List<User> students = userRepository.findByRole(User.Role.STUDENT);
        for (User student : students) {
            boolean sectionOk   = exam.getTargetSection()   == null || exam.getTargetSection().isBlank()   || exam.getTargetSection().equalsIgnoreCase(student.getSection());
            boolean semesterOk  = exam.getTargetSemester()  == null || exam.getTargetSemester().isBlank()  || exam.getTargetSemester().equalsIgnoreCase(student.getSemester());
            boolean branchOk    = exam.getTargetBranch()    == null || exam.getTargetBranch().isBlank()    || exam.getTargetBranch().equalsIgnoreCase(student.getBranch());
            
            if (sectionOk && semesterOk && branchOk) {
                notificationService.createNotification(
                    student.getId(),
                    "New Exam Scheduled",
                    "Exam '" + exam.getTitle() + "' has been scheduled. Check your portal for more details.",
                    Notification.NotificationType.EXAM_SCHEDULED
                );
            }
        }

        return toExamResponse(exam);
    }

    @Transactional
    public void deleteExam(Long id) {
        examRepository.deleteById(id);
    }

    public long getExamCount() {
        return examRepository.count();
    }

    private ExamDTO.ExamResponse toExamResponse(Exam exam) {
        ExamDTO.ExamResponse response = new ExamDTO.ExamResponse();
        response.setId(exam.getId());
        response.setTitle(exam.getTitle());
        response.setDescription(exam.getDescription());
        response.setDuration(exam.getDuration());
        response.setTotalMarks(exam.getTotalMarks());
        response.setStatus(exam.getStatus().name());
        response.setIsAdaptive(exam.getIsAdaptive());
        response.setQuestionCount((int) questionRepository.countByExamId(exam.getId()));
        response.setCreatedBy(exam.getCreatedBy() != null ? exam.getCreatedBy().getName() : null);
        response.setStartTime(exam.getStartTime() != null ? exam.getStartTime().toString() : null);
        response.setEndTime(exam.getEndTime() != null ? exam.getEndTime().toString() : null);
        response.setCreatedAt(exam.getCreatedAt() != null ? exam.getCreatedAt().toString() : null);
        response.setTargetSection(exam.getTargetSection());
        response.setTargetSemester(exam.getTargetSemester());
        response.setTargetBranch(exam.getTargetBranch());
        return response;
    }
}
