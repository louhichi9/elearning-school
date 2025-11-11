from django.db import models
from django.contrib.auth.models import User
from django.core.validators import MinValueValidator, MaxValueValidator

class Teacher(models.Model):
    """
    Teacher profile linked to a user account.
    """
    user = models.OneToOneField(User, on_delete=models.CASCADE, primary_key=True, related_name='teacher_profile')
    bio = models.TextField(blank=True, help_text="A short biography of the teacher.")
    profile_picture = models.ImageField(upload_to='teachers/profile_pics/', blank=True, null=True)

    def __str__(self):
        return self.user.get_full_name() or self.user.username

class Student(models.Model):
    """
    Student profile linked to a user account.
    """
    user = models.OneToOneField(User, on_delete=models.CASCADE, primary_key=True, related_name='student_profile')
    date_of_birth = models.DateField(null=True, blank=True)

    def __str__(self):
        return self.user.get_full_name() or self.user.username

class Course(models.Model):
    """
    Represents a course created by a teacher.
    """
    teacher = models.ForeignKey(Teacher, on_delete=models.CASCADE, related_name='courses')
    title = models.CharField(max_length=200)
    description = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    students = models.ManyToManyField(Student, through='Enrollment', related_name='enrolled_courses')

    def __str__(self):
        return self.title

class Enrollment(models.Model):
    """
    Links a student to a course they are enrolled in.
    """
    student = models.ForeignKey(Student, on_delete=models.CASCADE)
    course = models.ForeignKey(Course, on_delete=models.CASCADE)
    enrolled_on = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('student', 'course') # A student can only enroll once in a course

    def __str__(self):
        return f"{self.student} enrolled in {self.course}"

class Lesson(models.Model):
    """
    An individual lesson within a course.
    """
    course = models.ForeignKey(Course, on_delete=models.CASCADE, related_name='lessons')
    title = models.CharField(max_length=200)
    content = models.TextField(help_text="Lesson content, can be Markdown or HTML.")
    video_url = models.URLField(blank=True, null=True)
    order = models.PositiveIntegerField(help_text="Order of the lesson within the course.")

    class Meta:
        ordering = ['order']
        unique_together = ('course', 'order')

    def __str__(self):
        return f"{self.course.title} - {self.title}"

class Assignment(models.Model):
    """
    An assignment that is part of a lesson.
    """
    lesson = models.ForeignKey(Lesson, on_delete=models.CASCADE, related_name='assignments')
    title = models.CharField(max_length=200)
    description = models.TextField()
    due_date = models.DateTimeField(null=True, blank=True)

    def __str__(self):
        return self.title

class Submission(models.Model):
    """
    A student's submission for an assignment.
    """
    assignment = models.ForeignKey(Assignment, on_delete=models.CASCADE, related_name='submissions')
    student = models.ForeignKey(Student, on_delete=models.CASCADE, related_name='submissions')
    submitted_at = models.DateTimeField(auto_now_add=True)
    content = models.TextField(help_text="Student's answer or content for the submission.")
    file = models.FileField(upload_to='submissions/files/', blank=True, null=True)

    class Meta:
        unique_together = ('assignment', 'student')

    def __str__(self):
        return f"Submission by {self.student} for {self.assignment}"

class Grade(models.Model):
    """
    Grade for a student's submission.
    """
    submission = models.OneToOneField(Submission, on_delete=models.CASCADE, related_name='grade')
    teacher = models.ForeignKey(Teacher, on_delete=models.SET_NULL, null=True, help_text="Teacher who graded the submission.")
    score = models.DecimalField(max_digits=5, decimal_places=2, validators=[MinValueValidator(0.0)])
    comments = models.TextField(blank=True)
    graded_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Grade for {self.submission}: {self.score}"