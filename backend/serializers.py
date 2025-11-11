from rest_framework import serializers
from django.contrib.auth.models import User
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

# --- User and Profile Serializers ---

class UserSerializer(serializers.ModelSerializer):
    """Serializer for the User model, used for nesting."""
    class Meta:
        model = User
        fields = ['id', 'username', 'first_name', 'last_name', 'email']


class TeacherSerializer(serializers.ModelSerializer):
    """Serializer for the Teacher profile."""
    user = UserSerializer(read_only=True)

    class Meta:
        model = Teacher
        fields = ['user', 'bio', 'profile_picture']


class StudentSerializer(serializers.ModelSerializer):
    """Serializer for the Student profile."""
    user = UserSerializer(read_only=True)

    class Meta:
        model = Student
        fields = ['user', 'date_of_birth']


# --- Course and Lesson Serializers ---

class LessonSerializer(serializers.ModelSerializer):
    """Serializer for individual Lessons."""
    class Meta:
        model = Lesson
        fields = ['id', 'title', 'content', 'video_url', 'order', 'course']
        read_only_fields = ['course'] # Course is set by the URL, not the payload


class CourseListSerializer(serializers.ModelSerializer):
    """
    A simplified serializer for listing Courses.
    Shows teacher's name instead of the full nested object.
    """
    teacher = serializers.StringRelatedField()

    class Meta:
        model = Course
        fields = ['id', 'title', 'description', 'teacher', 'created_at']


class CourseDetailSerializer(serializers.ModelSerializer):
    """
    A detailed serializer for a single Course instance.
    Includes nested lessons.
    """
    teacher = TeacherSerializer(read_only=True)
    lessons = LessonSerializer(many=True, read_only=True)

    class Meta:
        model = Course
        fields = ['id', 'title', 'description', 'teacher', 'lessons', 'created_at', 'updated_at']


class EnrollmentSerializer(serializers.ModelSerializer):
    """Serializer for the Student-Course enrollment link."""
    student = StudentSerializer(read_only=True)
    course = CourseListSerializer(read_only=True)

    class Meta:
        model = Enrollment
        fields = ['id', 'student', 'course', 'enrolled_on']


# --- Assignment, Submission, and Grade Serializers ---

class AssignmentSerializer(serializers.ModelSerializer):
    """Serializer for Assignments within a Lesson."""
    class Meta:
        model = Assignment
        fields = ['id', 'title', 'description', 'due_date', 'lesson']


class GradeSerializer(serializers.ModelSerializer):
    """Serializer for a Grade, typically nested within a Submission."""
    teacher = serializers.StringRelatedField()

    class Meta:
        model = Grade
        fields = ['id', 'score', 'comments', 'graded_at', 'teacher']


class SubmissionSerializer(serializers.ModelSerializer):
    """
    Serializer for a Student's Submission.
    Includes the nested Grade.
    """
    grade = GradeSerializer(read_only=True)
    student = StudentSerializer(read_only=True)

    class Meta:
        model = Submission
        fields = [
            'id', 'assignment', 'student', 'submitted_at',
            'content', 'file', 'grade'
        ]
        # Student is set based on the authenticated user, not payload
        read_only_fields = ['student']