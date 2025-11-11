from django.contrib import admin
from .models import (
    Teacher,
    Student,
    Course,
    Enrollment,
    Lesson,
    Assignment,
    Submission,
    Grade,
)

@admin.register(Teacher)
class TeacherAdmin(admin.ModelAdmin):
    """Admin configuration for the Teacher model."""
    list_display = ('__str__', 'user')
    search_fields = ('user__username', 'user__first_name', 'user__last_name', 'bio')

@admin.register(Student)
class StudentAdmin(admin.ModelAdmin):
    """Admin configuration for the Student model."""
    list_display = ('__str__', 'date_of_birth')
    search_fields = ('user__username', 'user__first_name', 'user__last_name')

class LessonInline(admin.TabularInline):
    """Allows editing Lessons directly within the Course admin page."""
    model = Lesson
    extra = 1  # How many extra forms to show

@admin.register(Course)
class CourseAdmin(admin.ModelAdmin):
    """Admin configuration for the Course model."""
    list_display = ('title', 'teacher', 'created_at')
    list_filter = ('teacher',)
    search_fields = ('title', 'description')
    inlines = [LessonInline] # Add lessons directly from the course page

@admin.register(Enrollment)
class EnrollmentAdmin(admin.ModelAdmin):
    """Admin configuration for the Enrollment model."""
    list_display = ('student', 'course', 'enrolled_on')
    list_filter = ('course',)
    autocomplete_fields = ['student', 'course']

@admin.register(Lesson)
class LessonAdmin(admin.ModelAdmin):
    """Admin configuration for the Lesson model."""
    list_display = ('title', 'course', 'order')
    list_filter = ('course__title',)
    search_fields = ('title', 'content')
    ordering = ('course', 'order')

@admin.register(Assignment)
class AssignmentAdmin(admin.ModelAdmin):
    """Admin configuration for the Assignment model."""
    list_display = ('title', 'lesson', 'due_date')
    list_filter = ('lesson__course__title',)
    search_fields = ('title', 'description')

class GradeInline(admin.StackedInline):
    """Allows grading a submission directly from the Submission admin page."""
    model = Grade
    extra = 0 # Don't show an extra form for a new grade unless needed
    can_delete = False

@admin.register(Submission)
class SubmissionAdmin(admin.ModelAdmin):
    """Admin configuration for the Submission model."""
    list_display = ('__str__', 'submitted_at')
    list_filter = ('assignment__lesson__course', 'student')
    search_fields = ('student__user__username', 'assignment__title')
    inlines = [GradeInline]

@admin.register(Grade)
class GradeAdmin(admin.ModelAdmin):
    """Admin configuration for the Grade model."""
    list_display = ('submission', 'score', 'teacher', 'graded_at')
    list_filter = ('teacher',)
    search_fields = ('submission__student__user__username', 'submission__assignment__title')
    autocomplete_fields = ['submission', 'teacher']
